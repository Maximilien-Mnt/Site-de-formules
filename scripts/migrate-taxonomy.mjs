// Migration des catégories actuelles vers la nouvelle taxonomie subject → thème → sous-thème.
// Ajoute le champ `taxonomy: { theme, subtheme? }` à chaque formule et exercice.
// Usage : node scripts/migrate-taxonomy.mjs        (dry-run, aucun fichier modifié)
//         node scripts/migrate-taxonomy.mjs --write (applique les modifications)
// Les cas qui ne peuvent pas être mappés de façon évidente ne sont PAS devinés :
// ils sont listés dans docs/features/MIGRATION-REPORT.md pour décision manuelle.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs'
import { join, basename, extname } from 'node:path'
import { fileURLToPath } from 'node:url'
import YAML from 'yaml'

const ROOT = fileURLToPath(new URL('../src/content/', import.meta.url))
const WRITE = process.argv.includes('--write')
const REPORT_PATH = join(process.cwd(), 'docs/features/MIGRATION-REPORT.md')

const report = []
let nFormulas = 0
let nExercises = 0
let nChanged = 0
let nMapped = 0
let nAmbiguous = 0

const list = (dir, ext) => (existsSync(dir) ? readdirSync(dir).filter((f) => extname(f) === ext) : [])
const readYaml = (p) => YAML.parse(readFileSync(p, 'utf8')) ?? {}
const writeYaml = (p, d) => writeFileSync(p, YAML.stringify(d))

function note(file, id, field, current, reason) {
  report.push({ file, id, field, current: current === undefined ? '(absent)' : String(current), reason })
}

// Table de correspondance explicite : ancien slug de thème → nouveau { theme, subtheme? }
const OLD_TO_NEW = {
  'calcul-de-base': { theme: 'nombres-calcul' },
  'fractions-proportionnalite': { theme: 'nombres-calcul' },
  'puissances-racines': { theme: 'nombres-calcul', subtheme: 'puissances-racines' },
  'perimetres-aires-volumes': { theme: 'mesures-grandeurs' },
  'geometrie-plane-classique': { theme: 'geometrie' },
  'geometrie-analytique-plan': { theme: 'geometrie', subtheme: 'geometrie-analytique' },
  'geometrie-espace': { theme: 'geometrie', subtheme: 'geometrie-espace' },
  'triangle-quelconque': { theme: 'geometrie', subtheme: 'triangles' },
  'triangle-rectangle-trigo-base': { theme: 'trigonometrie', subtheme: 'rapports-trigonometriques' },
  'trigonometrie-plane': { theme: 'trigonometrie' },
  'premier-degre': { theme: 'algebre', subtheme: 'equations-inequations' },
  'identites-developpements': { theme: 'algebre', subtheme: 'identites-remarquables' },
  'second-degre': { theme: 'algebre', subtheme: 'equations-second-degre' },
  'etude-de-fonctions': { theme: 'fonctions' },
  'exponentielles-logarithmes': { theme: 'fonctions', subtheme: 'exponentielle-logarithme' },
  'limites-continuite': { theme: 'analyse', subtheme: 'limites' },
  'derivees': { theme: 'analyse', subtheme: 'derivation' },
  'calcul-integral': { theme: 'analyse', subtheme: 'integration' },
  'analyse-avancee': { theme: 'analyse', subtheme: 'equations-differentielles' },
  'suites-series': { theme: 'suites' },
  'probabilites': { theme: 'probabilites' },
  'statistiques-lois': { theme: 'statistiques' },
  'denombrement': { theme: 'denombrement' },
  'matrices-determinants': { theme: 'algebre-lineaire', subtheme: 'matrices' },
  'nombres-complexes': null,
  'arithmetique-nombres': { theme: 'arithmetique' },
}

// ---------------------------------------------------------------------------
// 1. Construire la map formule → ancien(s) thème(s) depuis les fichiers thèmes.
// ---------------------------------------------------------------------------

const formulasOfOldTheme = new Map()
const oldThemeOfFormula = new Map()
const themeFormulaLists = new Map()

const themeDir = join(ROOT, 'themes')
for (const f of list(themeDir, '.yaml')) {
  const oldSlug = basename(f, '.yaml')
  const d = readYaml(join(themeDir, f))
  const ids = (d.formulas ?? []).slice()
  themeFormulaLists.set(oldSlug, ids)
  const set = new Set(ids)
  formulasOfOldTheme.set(oldSlug, set)
  for (const id of ids) {
    if (!oldThemeOfFormula.has(id)) oldThemeOfFormula.set(id, new Set())
    oldThemeOfFormula.get(id).add(oldSlug)
  }
}

// ---------------------------------------------------------------------------
// 2. Mapper chaque formule vers le nouveau { theme, subtheme }.
// ---------------------------------------------------------------------------

const formulaTaxonomy = new Map()

for (const [id, oldThemes] of oldThemeOfFormula) {
  if (oldThemes.size > 1) {
    nAmbiguous++
    note(`formulas/${id}.yaml`, id, 'taxonomy', [...oldThemes].join(','), 'formule présente dans plusieurs thèmes anciens → ambigu')
    formulaTaxonomy.set(id, null)
    continue
  }
  const oldSlug = [...oldThemes][0]
  const mapping = OLD_TO_NEW[oldSlug]
  if (!mapping) {
    nAmbiguous++
    note(`formulas/${id}.yaml`, id, 'taxonomy', oldSlug, `ancien thème « ${oldSlug} » sans correspondance dans la nouvelle taxonomie`)
    formulaTaxonomy.set(id, null)
    continue
  }
  if (mapping === null) {
    nAmbiguous++
    note(`formulas/${id}.yaml`, id, 'taxonomy', oldSlug, `ancien thème « ${oldSlug} » non couvert par la nouvelle taxonomie (nombres complexes)`)
    formulaTaxonomy.set(id, null)
    continue
  }
  formulaTaxonomy.set(id, { theme: mapping.theme, ...(mapping.subtheme ? { subtheme: mapping.subtheme } : {}) })
  nMapped++
}

// Formules présentes dans aucun thème ancien
for (const f of list(join(ROOT, 'formulas'), '.yaml')) {
  const id = basename(f, '.yaml')
  if (!oldThemeOfFormula.has(id)) {
    nAmbiguous++
    note(`formulas/${id}.yaml`, id, 'taxonomy', '(absent)', 'formule non listée dans aucun thème ancien')
    formulaTaxonomy.set(id, null)
  }
}

// ---------------------------------------------------------------------------
// 3. Appliquer la taxonomie aux formules.
// ---------------------------------------------------------------------------

const formulaDir = join(ROOT, 'formulas')
for (const f of list(formulaDir, '.yaml')) {
  const id = basename(f, '.yaml')
  const p = join(formulaDir, f)
  const d = readYaml(p)
  nFormulas++
  const tax = formulaTaxonomy.get(id)
  if (tax) {
    d.taxonomy = tax
    if (WRITE) { writeYaml(p, d); nChanged++ }
  }
}

// ---------------------------------------------------------------------------
// 4. Déduire la taxonomie des exercices depuis leur(s) formule(s).
// ---------------------------------------------------------------------------

const exerciseDir = join(ROOT, 'exercises')
for (const f of list(exerciseDir, '.yaml')) {
  const id = basename(f, '.yaml')
  const p = join(exerciseDir, f)
  const d = readYaml(p)
  nExercises++

  const refThemes = new Set()
  let ambiguous = false
  for (const fid of d.formulas ?? []) {
    const tax = formulaTaxonomy.get(fid)
    if (!tax) {
      ambiguous = true
      break
    }
    refThemes.add(JSON.stringify(tax))
  }

  if (ambiguous || refThemes.size === 0) {
    nAmbiguous++
    note(`exercises/${id}.yaml`, id, 'taxonomy', (d.formulas ?? []).join(','), 'impossible de déduire un thème unique depuis les formules liées')
    continue
  }
  if (refThemes.size > 1) {
    nAmbiguous++
    note(`exercises/${id}.yaml`, id, 'taxonomy', d.formulas.join(','), 'les formules liées renvoient à plusieurs thèmes → ambigu')
    continue
  }
  const tax = JSON.parse([...refThemes][0])
  d.taxonomy = tax
  if (WRITE) { writeYaml(p, d); nChanged++ }
}

// ---------------------------------------------------------------------------
// 5. kind (par-coeur / a-retrouver) non déductible → signalé une fois.
// ---------------------------------------------------------------------------

note('formules (global)', '(toutes)', 'kind', '(absent)', 'aucun champ kind dans le contenu actuel ; non deviné (par-coeur / a-retrouver). À renseigner manuellement après migration.')
note('exercices (global)', '(tous)', 'kind', '(déjà présent)', 'kind déjà présent (numeric/qcm/open), conservé.')

// ---------------------------------------------------------------------------
// Rapport
// ---------------------------------------------------------------------------

const modeLabel = WRITE ? 'ÉCRITURE' : 'dry-run (aucun fichier modifié)'
let md = `# Rapport de migration — taxonomie (thèmes / sous-thèmes)\n\n`
md += `Généré le ${new Date().toISOString()}\n`
md += `Mode : ${modeLabel}\n\n`
md += `${nFormulas} formule(s), ${nExercises} exercice(s) analysé(s).\n`
md += `${nMapped} formule(s) mappée(s), ${nAmbiguous} cas ambigu(s), ${nChanged} fichier(s) ${WRITE ? 'écrit(s)' : 'à écrire'}.\n\n`

md += `## Table de correspondance appliquée (ancien → nouveau)\n\n`
for (const [old, m] of Object.entries(OLD_TO_NEW)) {
  md += `- \`${old}\` → ${m === null ? 'NON MAPPÉ (ambigu)' : `\`theme: ${m.theme}\`${m.subtheme ? `, \`subtheme: ${m.subtheme}\`` : ''}`}\n`
}
md += `\n## Cas ambigus / non mappés (à décider manuellement)\n\n`
md += `Chaque ligne : fichier · id · champ · valeur actuelle · raison.\n\n`
if (report.length === 0) {
  md += 'Aucun cas ambigu.\\n'
} else {
  for (const r of report) {
    md += `- \`${r.file}\` · \`${r.id}\` · \`${r.field}\` · actuel : ${r.current} · ${r.reason}\n`
  }
}
md += `\n## Suivi\n\n- Relire docs/features/MIGRATION-REPORT.md et compléter les champs manquants.\n- Appliquer \`node scripts/migrate-taxonomy.mjs --write\` pour écrire les fichiers.\n- Puis exécuter \`npm run check:content\` pour valider les slugs de taxonomie.\n- Le champ \`kind\` (par-coeur / a-retrouver) n'est pas déductible et reste à renseigner manuellement.\n`

writeFileSync(REPORT_PATH, md)

console.log(`Migration taxonomie : ${nFormulas} formules, ${nExercises} exercices, ${nMapped} mappé(es), ${nAmbiguous} ambigu(s) → ${REPORT_PATH}`)
if (WRITE) console.log(`${nChanged} fichier(s) écrit(s).`)
else console.log('Dry-run : aucun fichier modifié. Passez --write pour appliquer.')


