// Segmentation d'une chaîne RichText en segments texte et mathématiques.
// - $$…$$  → bloc (display)
// - $…$    → inline
// - \$     → dollar littéral (échappé)
// - Typographie française : espace insécable avant : ; ? ! », après «.
export type RichSegment =
  | { type: 'text'; value: string }
  | { type: 'math'; value: string; display: boolean };

const NBSP = '\u00A0'; // espace insécable

/** Caractères devant lesquels on insère un NBSP s'il n'y en a pas déjà un. */
const BEFORE = new Set([':', ';', '?', '!', '»']);

/** Caractères après lesquels on insère un NBSP s'il n'y en a pas déjà un. */
const AFTER = new Set(['«']);

/**
 * Applique la typographie française à un segment de texte pur (hors maths).
 * Insère un NBSP avant : ; ? ! » et après « quand absent.
 */
function frTypography(text: string): string {
  let out = '';
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const prev = text[i - 1];
    const next = text[i + 1];

    // NBSP après «
    if (ch === '«' && next !== undefined && next !== ' ' && next !== NBSP) {
      out += '«' + NBSP;
      continue;
    }

    // NBSP avant : ; ? ! » (si le caractère précédent n'est pas déjà un espace/NBSP)
    if (BEFORE.has(ch) && prev !== undefined && prev !== ' ' && prev !== NBSP) {
      out += NBSP + ch;
      continue;
    }

    out += ch;
  }
  return out;
}

/**
 * Segmente une chaîne RichText.
 * Les dollars échappés `\$` deviennent des dollars littéraux dans le texte.
 * Les mathématiques non fermées restent du texte brut.
 */
export function segmentRichText(text: string): RichSegment[] {
  const segments: RichSegment[] = [];

  // 1. Repère les dollars échappés \$, on les remplace par un marqueur privé.
  const ESCAPED = '\u0000DOLLAR\u0000';
  let working = text.replace(/\\\$/g, ESCAPED);

  // 2. Scan : d'abord $$…$$ (bloc), puis $…$ (inline).
  const blockRe = /\$\$([\s\S]+?)\$\$/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = blockRe.exec(working)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: 'text', value: frTypography(working.slice(lastIndex, match.index)) });
    }
    segments.push({ type: 'math', value: match[1], display: true });
    lastIndex = blockRe.lastIndex;
  }

  const rest = working.slice(lastIndex);
  const inlineRe = /\$([^$]+?)\$/g;
  let inlineLast = 0;
  let inlineMatch: RegExpExecArray | null;
  while ((inlineMatch = inlineRe.exec(rest)) !== null) {
    if (inlineMatch.index > inlineLast) {
      segments.push({ type: 'text', value: frTypography(rest.slice(inlineLast, inlineMatch.index)) });
    }
    segments.push({ type: 'math', value: inlineMatch[1], display: false });
    inlineLast = inlineRe.lastIndex;
  }
  if (inlineLast < rest.length) {
    segments.push({ type: 'text', value: frTypography(rest.slice(inlineLast)) });
  }

  // 3. Rétablit les dollars littéraux échappés dans les segments texte.
  return segments.map((seg) =>
    seg.type === 'text'
      ? { type: 'text', value: seg.value.split(ESCAPED).join('$') }
      : seg,
  );
}
