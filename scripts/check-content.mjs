// Valide la cohérence du contenu : références, textes manquants, sections, QCM.
// Usage : npm run check:content   (nécessite le paquet « yaml » en devDependency)
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, basename, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';
import { THEME_SUBTHEMES } from '../src/data/theme-taxonomy.js';
import katex from 'katex';

// Macros LaTeX communes declarees a KaTeX (source de verite : src/lib/math/katex-macros.ts).
const KATEX_MACROS = { '\\R': '\\mathbb{R}', '\\N': '\\mathbb{N}', '\\Z': '\\mathbb{Z}', '\\Q': '\\mathbb{Q}', '\\C': '\\mathbb{C}', '\\abs': '\\left|{#1}\\right|', '\\norm': '\\left\\|{#1}\\right\\|', '\\vect': '\\overrightarrow{#1}', '\\dd': '\\mathrm{d}', '\\deg': '^\\circ' };
const SYMBOL_FAMILIES = ['operateurs','relations','ensembles','logique','analyse','geometrie','grec','probabilites','fonctions'];
const DOMAINS = ['arithmetic','algebra','geometry','trigonometry','calculus','probability','statistics','linear-algebra','discrete','number-theory'];
const UNICODE_RE = /^U\+[0-9A-Fa-f]{4,6}$/;

const ROOT = fileURLToPath(new URL('../src/content/', import.meta.url));
const LANGS = ['fr']; // ajouter les langues ici quand elles existent
const REF_LANG = 'fr'; // langue de référence : erreurs ; autres langues : avertissements
const SECTION_KINDS = ['intuition', 'explanation', 'proof', 'history', 'methods', 'applications', 'mistakes', 'further'];
const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const errors = [];
const warnings = [];
const err = (m) => errors.push(m);
const warn = (m) => warnings.push(m);
const issue = (lang) => (lang === REF_LANG ? err : warn);

const list = (dir, ext) => (existsSync(dir) ? readdirSync(dir).filter((f) => extname(f) === ext) : []);
const readYaml = (p) => YAML.parse(readFileSync(p, 'utf8')) ?? {};

function readFrontmatter(p) {
  const raw = readFileSync(p, 'utf8');
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) {
    err(`${p}: frontmatter manquant`);
    return { data: {}, body: raw };
  }
  return { data: YAML.parse(m[1]) ?? {}, body: m[2] };
}

// --- Chargement ---
const formulas = new Map();
for (const f of list(join(ROOT, 'formulas'), '.yaml')) {
  const id = basename(f, '.yaml');
  if (!ID.test(id)) err(`formulas/${f}: identifiant invalide (kebab-case ASCII)`);
  formulas.set(id, readYaml(join(ROOT, 'formulas', f)));
}
const exercises = new Map();
for (const f of list(join(ROOT, 'exercises'), '.yaml')) {
  const id = basename(f, '.yaml');
  if (!ID.test(id)) err(`exercises/${f}: identifiant invalide (kebab-case ASCII)`);
  exercises.set(id, readYaml(join(ROOT, 'exercises', f)));
}

// --- Formules ---
for (const [id, d] of formulas) {
  for (const k of ['subject', 'domain', 'level', 'difficulty', 'latex', 'variables']) {
    if (d[k] === undefined) err(`formulas/${id}: champ requis manquant « ${k} »`);
  }
  if (!(d.level >= 1 && d.level <= 7)) err(`formulas/${id}: level doit être entre 1 et 7`);
  if (!(d.difficulty >= 1 && d.difficulty <= 5)) err(`formulas/${id}: difficulty doit être entre 1 et 5`);
  for (const k of ['prerequisites', 'related', 'confusedWith']) {
    for (const ref of d[k] ?? []) {
      const rid = typeof ref === 'string' ? ref : ref?.id;
      if (rid === id) err(`formulas/${id}: ${k} contient la formule elle-même`);
      else if (rid && !formulas.has(rid)) err(`formulas/${id}: ${k} → « ${rid} » n'existe pas`);
    }
  }
  const vids = (d.variants ?? []).map((v) => v.id);
  if (new Set(vids).size !== vids.length) err(`formulas/${id}: identifiants de variantes en double`);
  const symbols = (d.variables ?? []).map((v) => v.symbol);

  // Taxonomie : le slug de thème (et sous-thème) doit exister dans la taxonomie.
  if (d.taxonomy) {
    const validThemes = THEME_SUBTHEMES[d.subject] ?? {}
    if (!validThemes[d.taxonomy.theme]) {
      err(`formulas/${id}: taxonomy.theme « ${d.taxonomy.theme} » invalide pour le subject « ${d.subject} »`)
    } else if (d.taxonomy.subtheme && !validThemes[d.taxonomy.theme].includes(d.taxonomy.subtheme)) {
      err(`formulas/${id}: taxonomy.subtheme « ${d.taxonomy.subtheme} » invalide pour le thème « ${d.taxonomy.theme} »`)
    }
  } else {
    warn(`formulas/${id}: taxonomy.theme/subtheme manquant (migration des catégories en cours)`)
  }

  for (const lang of LANGS) {
    const p = join(ROOT, 'formula-texts', lang, `${id}.mdx`);
    if (!existsSync(p)) {
      issue(lang)(`formula-texts/${lang}/${id}.mdx manquant`);
      continue;
    }
    const { data, body } = readFrontmatter(p);
    const where = `formula-texts/${lang}/${id}.mdx`;
    if (!data.title) err(`${where}: title manquant`);
    if (!data.summary) err(`${where}: summary manquant`);
    for (const s of symbols) if (!data.variableNames?.[s]) warn(`${where}: variableNames sans « ${s} »`);
    for (const k of Object.keys(data.variableNames ?? {})) {
      if (!symbols.includes(k)) err(`${where}: variableNames « ${k} » absent de variables du fichier partagé`);
    }
    for (const v of d.variants ?? []) if (!data.variantLabels?.[v.id]) warn(`${where}: variantLabels sans « ${v.id} »`);
    const kinds = [...body.matchAll(/<Section\s+kind="([a-z]+)"/g)].map((m) => m[1]);
    for (const k of kinds) if (!SECTION_KINDS.includes(k)) err(`${where}: section inconnue « ${k} »`);
    if (!kinds.includes('explanation')) err(`${where}: section « explanation » obligatoire`);
    if (new Set(kinds).size !== kinds.length) err(`${where}: section dupliquée`);
  }
}

// --- Exercices ---
for (const [id, d] of exercises) {
  for (const k of ['subject', 'domain', 'level', 'difficulty', 'formulas', 'kind']) {
    if (d[k] === undefined) err(`exercises/${id}: champ requis manquant « ${k} »`);
  }
  for (const ref of d.formulas ?? []) {
    const rid = typeof ref === 'string' ? ref : ref?.id;
    if (!rid || !formulas.has(rid)) err(`exercises/${id}: formulas → « ${rid ?? ref} » n'existe pas`);
  }
  if (d.kind === 'numeric' && typeof d.answer?.value !== 'number') err(`exercises/${id}: answer.value numérique requis`);
  if (d.kind === 'qcm') {
    if (!Array.isArray(d.choices) || d.choices.length < 2) err(`exercises/${id}: au moins 2 choices`);
    for (const c of d.correct ?? []) if (!(d.choices ?? []).includes(c)) err(`exercises/${id}: correct « ${c} » absent de choices`);
    if (!d.correct?.length) err(`exercises/${id}: correct requis`);
  }
  if (!['numeric', 'qcm', 'open'].includes(d.kind)) err(`exercises/${id}: kind invalide « ${d.kind} »`);

  // Taxonomie : le slug de thème (et sous-thème) doit exister dans la taxonomie.
  if (d.taxonomy) {
    const validThemes = THEME_SUBTHEMES[d.subject] ?? {}
    if (!validThemes[d.taxonomy.theme]) {
      err(`exercises/${id}: taxonomy.theme « ${d.taxonomy.theme} » invalide pour le subject « ${d.subject} »`)
    } else if (d.taxonomy.subtheme && !validThemes[d.taxonomy.theme].includes(d.taxonomy.subtheme)) {
      err(`exercises/${id}: taxonomy.subtheme « ${d.taxonomy.subtheme} » invalide pour le thème « ${d.taxonomy.theme} »`)
    }
  } else {
    warn(`exercises/${id}: taxonomy.theme/subtheme manquant (migration des catégories en cours)`)
  }

  for (const lang of LANGS) {
    const p = join(ROOT, 'exercise-texts', lang, `${id}.yaml`);
    if (!existsSync(p)) {
      issue(lang)(`exercise-texts/${lang}/${id}.yaml manquant`);
      continue;
    }
    const t = readYaml(p);
    const where = `exercise-texts/${lang}/${id}.yaml`;
    for (const k of ['title', 'statement', 'solution']) if (!t[k]) err(`${where}: « ${k} » manquant`);
    if (d.kind === 'qcm') {
      for (const c of d.choices ?? []) if (!t.choices?.[c]) err(`${where}: libellé du choix « ${c} » manquant`);
    }
  }
}

// --- Textes orphelins ---
for (const lang of LANGS) {
  for (const f of list(join(ROOT, 'formula-texts', lang), '.mdx')) {
    if (!formulas.has(basename(f, '.mdx'))) err(`formula-texts/${lang}/${f}: aucune formule partagée correspondante`);
  }
  for (const f of list(join(ROOT, 'exercise-texts', lang), '.yaml')) {
    if (!exercises.has(basename(f, '.yaml'))) err(`exercise-texts/${lang}/${f}: aucun exercice partagé correspondant`);
  }
}

// --- Schémas : bornes stage/difficulty et unicité id/slug ---
const allIds = new Map();
const allSlugs = new Map();

function registerId(file, kind, id) {
  const key = kind + '/' + id;
  if (allIds.has(key)) {
    const prev = allIds.get(key);
    err(file + ': identifiant « ' + id + ' » dupliqué (déjà dans ' + prev.file + ')');
  } else {
    allIds.set(key, { file });
  }
}

function registerSlug(file, kind, slug, source) {
  if (slug === undefined || slug === null) return;
  const key = kind + '/' + slug;
  if (allSlugs.has(key)) {
    const prev = allSlugs.get(key);
    err(file + ': slug « ' + slug + ' » dupliqué (' + source + ', déjà dans ' + prev.file + ' via ' + prev.source + ')');
  } else {
    allSlugs.set(key, { file, source });
  }
}

// Formules
for (const [id, d] of formulas) {
  const file = 'formulas/' + id + '.yaml';
  registerId(file, 'formula', id);
  if (d.stage !== undefined && !(d.stage >= 1 && d.stage <= 16)) err(file + ': stage doit être entre 1 et 16 (valeur ' + d.stage + ')');
  if (d.difficulty !== undefined && !(d.difficulty >= 1 && d.difficulty <= 7)) err(file + ': difficulty doit être entre 1 et 7 (valeur ' + d.difficulty + ')');
  const slug = d.slug ?? id;
  registerSlug(file, 'formula', slug, 'slug');
  for (const ps of d.previousSlugs ?? []) registerSlug(file, 'formula', ps, 'previousSlugs');
}

// Exercices
for (const [id, d] of exercises) {
  const file = 'exercises/' + id + '.yaml';
  registerId(file, 'exercise', id);
  if (d.stage !== undefined && !(d.stage >= 1 && d.stage <= 16)) err(file + ': stage doit être entre 1 et 16 (valeur ' + d.stage + ')');
  if (d.difficulty !== undefined && !(d.difficulty >= 1 && d.difficulty <= 7)) err(file + ': difficulty doit être entre 1 et 7 (valeur ' + d.difficulty + ')');
  const slug = d.slug ?? id;
  registerSlug(file, 'exercise', slug, 'slug');
  for (const ps of d.previousSlugs ?? []) registerSlug(file, 'exercise', ps, 'previousSlugs');
}

// --- Symboles (F1) ---
const symbolsMap = new Map();
for (const f of list(join(ROOT, 'symbols'), '.yaml')) {
  const id = basename(f, '.yaml');
  if (!ID.test(id)) err(`symbols/${f}: identifiant invalide (kebab-case ASCII)`);
  const d = readYaml(join(ROOT, 'symbols', f));
  d.id = id;
  symbolsMap.set(id, d);
}

for (const [id, d] of symbolsMap) {
  const file = `symbols/${id}.yaml`;
  for (const k of ['glyph', 'latex', 'unicode', 'name', 'family', 'reading', 'usage']) {
    if (d[k] === undefined) err(`${file}: champ requis manquant « ${k} »`);
  }
  if (!SYMBOL_FAMILIES.includes(d.family)) err(`${file}: family « ${d.family} » inconnue`);

  // Unicode doit correspondre au point de code du glyphe (calculé, pas une valeur tapée).
  if (!UNICODE_RE.test(String(d.unicode))) {
    err(`${file}: unicode « ${d.unicode} » invalide (attendu U+XXXX)`);
  } else {
    const chars = [...String(d.glyph ?? '')];
    if (chars.length !== 1) {
      err(`${file}: le glyphe doit être un seul point de code`);
    } else {
      const expected = Number.parseInt(d.unicode.slice(2), 16);
      const actual = chars[0].codePointAt(0);
      if (actual !== expected) {
        err(`${file}: unicode ${d.unicode} ≠ point de code du glyphe (U+${actual.toString(16).toUpperCase().padStart(4, '0')} attendu)`);
      }
    }
  }

  // Chaque macro (et le latex du symbole) doit compiler avec KaTeX.
  for (const m of d.macros ?? []) {
    try { katex.renderToString(String(m), { throwOnError: true, strict: 'error', macros: KATEX_MACROS }); }
    catch { err(`${file}: macro « ${m} » ne compile pas (KaTeX)`); }
  }
  if (typeof d.latex === 'string' && d.latex) {
    try { katex.renderToString(d.latex, { throwOnError: true, strict: 'error', macros: KATEX_MACROS }); }
    catch { err(`${file}: latex « ${d.latex} » ne compile pas (KaTeX)`); }
  }

  const ex = d.examples ?? [];
  if (!Array.isArray(ex) || ex.length < 1 || ex.length > 3) err(`${file}: il faut 1 à 3 exemples`);

  for (const c of d.confusions ?? []) {
    if (!symbolsMap.has(c?.symbol)) err(`${file}: confusion → « ${c?.symbol} » n'existe pas`);
    if (c?.symbol === id) err(`${file}: confusion vers lui-même`);
  }
  for (const r of d.related ?? []) {
    if (r === id) err(`${file}: related contient lui-même`);
    else if (!symbolsMap.has(r)) err(`${file}: related → « ${r} » n'existe pas`);
  }
}

// Homoglyphes : deux symboles ne partagent pas le même glyphe, sauf doublon déclaré (note).
{
  const byGlyph = new Map();
  for (const [id, d] of symbolsMap) {
    if (!byGlyph.has(d.glyph)) byGlyph.set(d.glyph, []);
    byGlyph.get(d.glyph).push({ id, d });
  }
  for (const [glyph, list] of byGlyph) {
    if (!list || list.length < 2) continue;
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i];
        const b = list[j];
        const declares = (from, to) => (from.d.confusions ?? []).some((c) => c?.symbol === to.id && c?.note);
        if (!declares(a, b) && !declares(b, a)) {
          err(`symbols de glyphe « ${glyph} » : « ${a.id} » et « ${b.id} » partagent le même glyphe sans homoglyphe déclaré`);
        }
      }
    }
  }
}

// --- Termes (F1) ---
const termsMap = new Map();
for (const f of list(join(ROOT, 'terms'), '.yaml')) {
  const id = basename(f, '.yaml');
  if (!ID.test(id)) err(`terms/${f}: identifiant invalide (kebab-case ASCII)`);
  const d = readYaml(join(ROOT, 'terms', f));
  d.id = id;
  termsMap.set(id, d);
}
for (const [id, d] of termsMap) {
  const file = `terms/${id}.yaml`;
  for (const k of ['term', 'definition', 'domain']) if (d[k] === undefined) err(`${file}: champ requis manquant « ${k} »`);
  if (!DOMAINS.includes(d.domain)) err(`${file}: domain « ${d.domain} » inconnu`);
  for (const r of d.related ?? []) {
    if (r === id) err(`${file}: related contient lui-même`);
    else if (!termsMap.has(r)) err(`${file}: related → « ${r} » n'existe pas`);
  }
}

// Unicité id/slug (previousSlugs inclus) pour les symboles et les termes.
for (const [id, d] of symbolsMap) {
  const file = `symbols/${id}.yaml`;
  registerId(file, 'symbol', id);
  registerSlug(file, 'symbol', d.slug ?? id, 'slug');
  for (const ps of d.previousSlugs ?? []) registerSlug(file, 'symbol', ps, 'previousSlugs');
}
for (const [id, d] of termsMap) {
  const file = `terms/${id}.yaml`;
  registerId(file, 'term', id);
  registerSlug(file, 'term', d.slug ?? id, 'slug');
  for (const ps of d.previousSlugs ?? []) registerSlug(file, 'term', ps, 'previousSlugs');
}


for (const w of warnings) console.warn(`⚠  ${w}`);
for (const e of errors) console.error(`✖  ${e}`);
console.log(`\n${formulas.size} formules, ${exercises.size} exercices, ${symbolsMap.size} symboles, ${termsMap.size} termes — ${errors.length} erreur(s), ${warnings.length} avertissement(s).`);
process.exit(errors.length ? 1 : 0);
