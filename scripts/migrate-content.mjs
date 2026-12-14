// Convertit le contenu existant vers les nouveaux schémas (niveaux 1-16, difficulté 1-7, champs communs).
// Usage : node scripts/migrate-content.mjs        (dry-run par défaut, aucun fichier modifié)
//         node scripts/migrate-content.mjs --write (applique les modifications)
// Les champs qui ne peuvent pas être déduits de façon évidente ne sont PAS devinés :
// ils sont listés dans docs/features/MIGRATION-REPORT.md pour décision manuelle.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, basename, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';

const ROOT = fileURLToPath(new URL('../src/content/', import.meta.url));
const WRITE = process.argv.includes('--write');
const NOW = new Date().toISOString();

const report = []; // { file, id, field, current, reason }
let nFormulas = 0;
let nExercises = 0;
let nChanged = 0;

function note(file, id, field, current, reason) {
  report.push({ file, id, field, current: current === undefined ? '(absent)' : String(current), reason });
}

const list = (dir, ext) => (existsSync(dir) ? readdirSync(dir).filter((f) => extname(f) === ext) : []);
const readYaml = (p) => YAML.parse(readFileSync(p, 'utf8')) ?? {};

function baseFields(p, id, d) {
  const out = {};
  out.id = id;
  out.slug = id;
  out.previousSlugs = [];
  out.subject = d.subject ?? 'maths';
  // stage : level (neutre 1-7) ne mappe pas de manière évidente sur un stade pays (1-16) → non deviné.
  note(p, id, 'stage', d.level, 'level (neutre 1-7) ne mappe pas de manière évidente sur un stade pays (1-16)');
  out.difficulty = d.difficulty; // identité : ancienne échelle 1-5 est incluse dans la nouvelle 1-7
  out.tags = [];
  out.reviewed = d.reviewed ?? false;
  out.source = d.source;
  out.createdAt = NOW;
  out.updatedAt = NOW;
  return out;
}

// --- Formules ---
const formulaDir = join(ROOT, 'formulas');
for (const f of list(formulaDir, '.yaml')) {
  const id = basename(f, '.yaml');
  const p = join(formulaDir, f);
  const d = readYaml(p);
  nFormulas++;
  const out = baseFields(p, id, d);
  // Champs spécifiques : non déduits du format ancien → signalés, non devinés.
  note(p, id, 'kind', undefined, 'aucun champ kind dans l’ancien format (par-coeur / a-retrouver)');
  note(p, id, 'usage', undefined, 'aucun champ usage');
  note(p, id, 'description', undefined, 'aucun champ description');
  note(p, id, 'explanation', undefined, 'corps MDX non extrait automatiquement');
  note(p, id, 'proof', undefined, 'aucun champ proof');
  note(p, id, 'history', undefined, 'aucun champ history');
  note(p, id, 'graph', undefined, 'aucun champ graph');
  note(p, id, 'methods', undefined, 'aucun champ methods');
  note(p, id, 'applications', undefined, 'aucun champ applications');
  note(p, id, 'pitfalls', undefined, 'aucun champ pitfalls');
  note(p, id, 'taxonomy.theme', undefined, 'aucun champ theme');
  note(p, id, 'taxonomy.subtheme', undefined, 'aucun champ subtheme');
  out.spoken = undefined;
  // Champs conservés / mappés directement.
  out.latex = d.latex;
  out.variables = d.variables ?? [];
  out.originYear = d.originYear;
  out.variants = d.variants ?? [];
  out.prerequisites = d.prerequisites ?? [];
  out.related = d.related ?? [];
  out.confusedWith = d.confusedWith ?? [];
  out.status = d.status;
  out.level = d.level; // conservé pour la rétro-compatibilité durant la transition
  if (WRITE) { writeFileSync(p, YAML.stringify(out)); nChanged++; }
}

// --- Exercices ---
const exerciseDir = join(ROOT, 'exercises');
for (const f of list(exerciseDir, '.yaml')) {
  const id = basename(f, '.yaml');
  const p = join(exerciseDir, f);
  const d = readYaml(p);
  nExercises++;
  const out = baseFields(p, id, d);
  let kind = d.kind;
  if (d.kind === 'qcm') kind = 'mcq';
  else if (d.kind === 'open') {
    note(p, id, 'kind', d.kind, 'open sans équivalent dans le nouveau schéma (numeric / expression / mcq)');
    kind = undefined;
  }
  out.kind = kind;
  note(p, id, 'statement', undefined, 'statement réside dans exercise-texts (non fusionné automatiquement)');
  note(p, id, 'solution', undefined, 'solution réside dans exercise-texts');
  note(p, id, 'hints', undefined, 'hints résident dans exercise-texts');
  note(p, id, 'pitfall', undefined, 'aucun champ pitfall');
  note(p, id, 'taxonomy.theme', undefined, 'aucun champ theme');
  note(p, id, 'taxonomy.subtheme', undefined, 'aucun champ subtheme');
  out.formulas = (d.formulas ?? []).map((fid) => ({ id: fid, role: 'main' }));
  note(p, id, 'formulas[].role', undefined, 'rôle main / support non déductible');
  out.estimatedMinutes = d.estimatedMinutes ?? 3;
  out.answer = d.answer;
  out.status = d.status;
  out.level = d.level; // conservé pour la rétro-compatibilité durant la transition
  if (WRITE) { writeFileSync(p, YAML.stringify(out)); nChanged++; }
}


// --- Rapport ---
const reportPath = join(process.cwd(), 'docs/features/MIGRATION-REPORT.md');
const modeLabel = WRITE ? 'ÉCRITURE' : 'dry-run (aucun fichier modifié)';
let md = `# Rapport de migration — contenu vers nouveaux schémas

Généré le ${new Date().toISOString()}
Mode : ${modeLabel}

${nFormulas} formule(s), ${nExercises} exercice(s) analysé(s).
${nChanged} fichier(s) ${WRITE ? 'écrit(s)' : 'à écrire'}.

## Cas non mappés (à décider manuellement)

Chaque ligne : fichier · id · champ · valeur actuelle · raison.

`;
if (report.length === 0) {
  md += 'Aucun cas non mappé.\\n';
} else {
  for (const r of report) {
    md += `- \`${r.file}\` · \`${r.id}\` · \`${r.field}\` · actuel : ${r.current} · ${r.reason}\\n`;
  }
}
md += `

## Suivi
- Relire docs/features/MIGRATION-REPORT.md et compléter les champs manquants.
- Appliquer \`node scripts/migrate-content.mjs --write\` pour écrire les fichiers.
- Puis exécuter \`npm run check:content\` pour valider les schémas.
`;
writeFileSync(reportPath, md);
console.log(`Migration : ${nFormulas} formules, ${nExercises} exercices, ${report.length} cas non mappés → docs/features/MIGRATION-REPORT.md`);
if (WRITE) console.log(`${nChanged} fichier(s) écrit(s).`);
else console.log('Dry-run : aucun fichier modifié. Passez --write pour appliquer.');
