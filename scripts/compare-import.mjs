// Compare un dossier d'import (ex. _import/) avec le dépôt, fichier par fichier, et copie les fichiers sans collision.
// Usage :
//   node scripts/compare-import.mjs _import                      rapport seul
//   node scripts/compare-import.mjs _import --copy-new          copie les NOUVEAUX fichiers de contenu (formules, textes, exercices)
//   node scripts/compare-import.mjs _import --copy-new --with-structure   copie aussi thèmes, parcours, intentions
//   node scripts/compare-import.mjs _import --replace formulas/aire-parallelogramme.yaml ...   remplace des fichiers en collision
import { readdirSync, readFileSync, existsSync, mkdirSync, copyFileSync, statSync } from 'node:fs';
import { join, dirname, relative, sep } from 'node:path';

const [importDir, ...args] = process.argv.slice(2);
if (!importDir || !existsSync(join(importDir, 'src', 'content'))) {
  console.error('Usage : node scripts/compare-import.mjs <dossier-import> [--copy-new] [--with-structure] [--replace <chemin relatif à src/content> ...]');
  process.exit(1);
}
const copyNew = args.includes('--copy-new');
const withStructure = args.includes('--with-structure');
const replaceIdx = args.indexOf('--replace');
const toReplace = replaceIdx >= 0 ? args.slice(replaceIdx + 1).filter((a) => !a.startsWith('--')) : [];

const CONTENT = ['formulas', 'formula-texts', 'exercises', 'exercise-texts'];
const STRUCTURE = ['themes', 'theme-texts', 'paths', 'path-texts', 'intents', 'intent-texts'];
const groups = withStructure ? [...CONTENT, ...STRUCTURE] : CONTENT;

const walk = (dir) => (existsSync(dir) ? readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)])) : []);
const same = (a, b) => readFileSync(a, 'utf8').replace(/\r\n/g, '\n') === readFileSync(b, 'utf8').replace(/\r\n/g, '\n');

const srcRoot = join(importDir, 'src', 'content');
const report = { new: [], identical: [], collision: [] };
for (const g of [...CONTENT, ...STRUCTURE]) {
  for (const f of walk(join(srcRoot, g))) {
    const rel = relative(srcRoot, f).split(sep).join('/');
    const target = join('src', 'content', rel);
    const kind = !existsSync(target) ? 'new' : same(f, target) ? 'identical' : 'collision';
    report[kind].push({ rel, group: g });
  }
}
const count = (kind, g) => report[kind].filter((x) => x.group === g).length;
console.log('\nGroupe                 nouveaux  identiques  collisions');
for (const g of [...CONTENT, ...STRUCTURE]) console.log(`${g.padEnd(22)} ${String(count('new', g)).padStart(8)} ${String(count('identical', g)).padStart(11)} ${String(count('collision', g)).padStart(11)}`);

if (report.collision.length) {
  console.log('\nCOLLISIONS (le fichier existe déjà dans le dépôt avec un contenu différent) :');
  for (const c of report.collision) console.log(`  ${c.rel}`);
}
// Formules du dépôt inconnues de l'import : candidates à doublon
const repoFormulas = walk(join('src', 'content', 'formulas')).map((f) => f.split(sep).pop());
const importFormulas = new Set(walk(join(srcRoot, 'formulas')).map((f) => f.split(sep).pop()));
console.log('\nFormules du dépôt absentes du lot importé (à classer dans un thème ou à fusionner) : voir `npm run audit:structure` après installation de la structure.');

if (toReplace.length) {
  for (const rel of toReplace) {
    const from = join(srcRoot, rel);
    const to = join('src', 'content', rel);
    if (!existsSync(from)) { console.error(`✖ absent de l'import : ${rel}`); continue; }
    mkdirSync(dirname(to), { recursive: true });
    copyFileSync(from, to);
    console.log(`↻ remplacé : ${rel}`);
  }
}
if (copyNew) {
  let n = 0;
  for (const x of report.new.filter((x) => groups.includes(x.group))) {
    const to = join('src', 'content', x.rel);
    mkdirSync(dirname(to), { recursive: true });
    copyFileSync(join(srcRoot, x.rel), to);
    n++;
  }
  console.log(`\n✔ ${n} nouveau(x) fichier(s) copié(s) vers src/content (collisions non touchées).`);
} else if (!toReplace.length) {
  console.log('\n(rapport seul : ajoute --copy-new pour copier les nouveaux fichiers)');
}
