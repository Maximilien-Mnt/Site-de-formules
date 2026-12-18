// Conversion d'une expression LaTeX vers une phrase lue en français.
// Sous-ensemble courant uniquement. Retourne `null` quand la construction
// n'est pas reconnue : le contenu doit alors fournir un champ `spoken` manuel.
// Le champ `spoken` manuel l'emporte toujours sur cette fonction.

// Lettres grecques (minuscules et majuscules courantes).
const GREEK: Record<string, string> = {
  alpha: 'alpha',
  beta: 'bêta',
  gamma: 'gamma',
  delta: 'delta',
  epsilon: 'epsilon',
  zeta: 'zêta',
  eta: 'êta',
  theta: 'thêta',
  iota: 'iota',
  kappa: 'kappa',
  lambda: 'lambda',
  mu: 'mu',
  nu: 'nu',
  xi: 'xi',
  omicron: 'omicron',
  pi: 'pi',
  rho: 'rho',
  sigma: 'sigma',
  tau: 'tau',
  upsilon: 'upsilon',
  phi: 'phi',
  chi: 'chi',
  psi: 'psi',
  omega: 'oméga',
  // Majuscules
  Gamma: 'Gamma',
  Delta: 'Delta',
  Theta: 'Thêta',
  Lambda: 'Lambda',
  Xi: 'Xi',
  Pi: 'Pi',
  Sigma: 'Sigma',
  Phi: 'Phi',
  Psi: 'Psi',
  Omega: 'Oméga',
};

// Comparaisons (clés sans antislash : on compare avec cmd.slice(1)).
const COMPARISONS: Record<string, string> = {
  leq: 'inférieur ou égal à',
  geq: 'supérieur ou égal à',
  neq: 'différent de',
  approx: 'approximativement égal à',
  equiv: 'équivalent à',
  propto: 'proportionnel à',
  le: 'inférieur ou égal à',
  ge: 'supérieur ou égal à',
};

const BS = 92; // charCode de '\'

/** Lit un contenu de groupe `{...}` ou un seul atome. */
function readAtom(s: string, i: number): { value: string; end: number } | null {
  if (i >= s.length) return null;
  if (s[i] === '{') {
    let depth = 0;
    let j = i;
    for (; j < s.length; j += 1) {
      if (s[j] === '{') depth += 1;
      else if (s[j] === '}') {
        depth -= 1;
        if (depth === 0) break;
      }
    }
    if (depth !== 0) return null;
    return { value: s.slice(i + 1, j), end: j + 1 };
  }
  return { value: s[i], end: i + 1 };
}

/** Lit un exposant ou indice optionnel `^{...}` ou `_{...}` (ou un seul char). */
function readSupSub(
  s: string,
  i: number,
): { kind: 'sup' | 'sub'; value: string; end: number } | null {
  if (i >= s.length || (s[i] !== '^' && s[i] !== '_')) return null;
  const kind = s[i] === '^' ? 'sup' : 'sub';
  const atom = readAtom(s, i + 1);
  if (!atom) return null;
  return { kind, value: atom.value, end: atom.end };
}

/** Lit \sqrt ou \sqrt[n]{...}. */
function readSqrt(s: string, i: number): { value: string; end: number } | null {
  if (s.charCodeAt(i) !== BS || s.slice(i + 1, i + 5) !== 'sqrt') return null;
  let j = i + 6;
  let index: string | undefined;
  if (s[j] === '[') {
    const k = s.indexOf(']', j);
    if (k === -1) return null;
    index = s.slice(j + 1, k);
    j = k + 1;
  }
  const atom = readAtom(s, j);
  if (!atom) return null;
  const inside = atom.value.trim();
  const prefix = index ? `racine ${index}ième de ` : 'racine carrée de ';
  return { value: prefix + inside, end: atom.end };
}

/** Lit \frac{a}{b}. */
export function readFrac(s: string, i: number): { value: string; end: number } | null {
  if (s.charCodeAt(i) !== BS || s.slice(i + 1, i + 5) !== 'frac') return null;
  const a = readAtom(s, i + 6);
  console.log('[readFrac] a=', JSON.stringify(a));
  if (!a) return null;
  const b = readAtom(s, a.end);
  console.log('[readFrac] b=', JSON.stringify(b));
  if (!b) return null;
  return { value: `${a.value} sur ${b.value}`, end: b.end };
}

/** Lit \sum_{i=a}^{b}. */
function readSum(s: string, i: number): { value: string; end: number } | null {
  if (s.charCodeAt(i) !== BS || s.slice(i + 1, i + 4) !== 'sum') return null;
  let j = i + 5;
  let under = '';
  let over = '';
  const sub = readSupSub(s, j);
  if (sub && sub.kind === 'sub') {
    under = sub.value;
    j = sub.end;
  }
  const sup = readSupSub(s, j);
  if (sup && sup.kind === 'sup') {
    over = sup.value;
    j = sup.end;
  }
  const m = under.match(/^([a-zA-Z])=(.+)$/);
  let phrase = 'somme';
  if (m) phrase += ` de ${m[1]} allant de ${m[2]}`;
  else if (under) phrase += ` (indice ${under})`;
  if (over) phrase += ` jusqu'à ${over}`;
  return { value: phrase, end: j };
}

/** Lit \int_{a}^{b}. */
function readIntegral(s: string, i: number): { value: string; end: number } | null {
  if (s.charCodeAt(i) !== BS || s.slice(i + 1, i + 5) !== 'int') return null;
  let j = i + 5;
  let lower = '';
  let upper = '';
  const sub = readSupSub(s, j);
  if (sub && sub.kind === 'sub') {
    lower = sub.value;
    j = sub.end;
  }
  const sup = readSupSub(s, j);
  if (sup && sup.kind === 'sup') {
    upper = sup.value;
    j = sup.end;
  }
  let phrase = 'intégrale';
  if (lower) phrase += ` de ${lower}`;
  if (upper) phrase += ` à ${upper}`;
  return { value: phrase, end: j };
}

/** Lit \abs{x} ou |x|. */
function readAbs(s: string, i: number): { value: string; end: number } | null {
  if (s[i] === '|') {
    const k = s.indexOf('|', i + 1);
    if (k === -1) return null;
    return { value: `valeur absolue de ${s.slice(i + 1, k)}`, end: k + 1 };
  }
  if (s.charCodeAt(i) === BS && s.slice(i + 1, i + 4) === 'abs') {
    const atom = readAtom(s, i + 4);
    if (!atom) return null;
    return { value: `valeur absolue de ${atom.value}`, end: atom.end };
  }
  return null;
}

/** Lit une commande \Nom ou \Nom{arg}. */
export function readCommand(s: string, i: number): { value: string; end: number } | null {
  if (s.charCodeAt(i) !== BS) return null;
  const m = s.slice(i).match(/^[\\][a-zA-Z]+/);
  if (!m) return null;
  const cmd = m[0];
  const name = cmd.slice(1);
  const end = i + cmd.length;

  if (name in COMPARISONS) return { value: COMPARISONS[name], end };
  if (name in GREEK) return { value: GREEK[name], end };

  if (name === 'pm') return { value: 'plus ou moins', end };
  if (name === 'times') return { value: 'fois', end };
  if (name === 'div') return { value: 'divisé par', end };
  if (name === 'infty') return { value: "l'infini", end };
  if (name === 'sqrt') return readSqrt(s, i);
  if (name === 'frac') return readFrac(s, i);
  if (name === 'sum') return readSum(s, i);
  if (name === 'int') return readIntegral(s, i);
  if (name === 'abs') return readAbs(s, i);
  if (name === 'dd') return { value: 'd', end };
  if (name === 'deg') return { value: 'degré', end };
  if (name === 'R') return { value: "l'ensemble des réels", end };
  if (name === 'N') return { value: "l'ensemble des entiers naturels", end };
  if (name === 'Z') return { value: "l'ensemble des entiers relatifs", end };
  if (name === 'Q') return { value: "l'ensemble des rationnels", end };
  if (name === 'C') return { value: "l'ensemble des complexes", end };

  return null;
}

/**
 * Convertit une expression LaTeX en phrase lue en français.
 * Retourne `null` si la construction n'est pas dans le sous-ensemble reconnu.
 */
export function latexToSpokenFr(latex: string): string | null {
  const s = latex.trim();
  if (!s) return null;

  const cmd = readCommand(s, 0);
  if (cmd && cmd.end === s.length) return cmd.value;

  const frac = readFrac(s, 0);
  if (frac && frac.end === s.length) return frac.value;

  const sqrt = readSqrt(s, 0);
  if (sqrt && sqrt.end === s.length) return sqrt.value;

  for (const reader of [readSum, readIntegral]) {
    const r = reader(s, 0);
    if (r && r.end === s.length) return r.value;
  }

  const abs = readAbs(s, 0);
  if (abs && abs.end === s.length) return abs.value;

  const atom = readAtom(s, 0);
  if (atom) {
    const supSub = readSupSub(s, atom.end);
    if (supSub && supSub.end === s.length) {
      let baseSpoken: string | null = null;
      const baseCmd = readCommand(s, 0);
      if (baseCmd && baseCmd.end === atom.end) baseSpoken = baseCmd.value;
      else if (/^[a-zA-Z]$/.test(atom.value)) baseSpoken = atom.value;
      else baseSpoken = null;

      if (baseSpoken !== null) {
        if (supSub.kind === 'sup') {
          if (supSub.value === '2') return `${baseSpoken} au carré`;
          if (supSub.value === '3') return `${baseSpoken} au cube`;
          return `${baseSpoken} puissance ${supSub.value}`;
        }
        if (supSub.kind === 'sub') return `${baseSpoken} indice ${supSub.value}`;
      }
    }
  }

  return null;
}
