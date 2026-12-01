// Audit de la structure du site : thèmes, parcours, intentions (« Que cherches-tu ? »).
// Complète check-content.mjs et audit-content.mjs. Usage : npm run audit:structure
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, basename, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';

const ROOT = fileURLToPath(new URL('../src/content/', import.meta.url));
const errors = [];
const warnings = [];
const err = (m) => errors.push(m);
const warn = (m) => warnings.push(m);

const ids = (dir) => (existsSync(join(ROOT, dir)) ? readdirSync(join(ROOT, dir)).filter((f) => extname(f) === '.yaml').map((f) => basename(f, '.yaml')) : []);
const read = (p) => YAML.parse(readFileSync(join(ROOT, p), 'utf8')) ?? {};

const formulas = new Map(ids('formulas').map((id) => [id, read(`formulas/${id}.yaml`)]));
const themes = new Map(ids('themes').map((id) => [id, read(`themes/${id}.yaml`)]));
const paths = new Map(ids('paths').map((id) => [id, read(`paths/${id}.yaml`)]));
const intents = new Map(ids('intents').map((id) => [id, read(`intents/${id}.yaml`)]));

const needText = (dir, id, fields, where) => {
  const p = `${dir}/fr/${id}.yaml`;
  if (!existsSync(join(ROOT, p))) return err(`${where}: texte français manquant (${p})`);
  const t = read(p);
  for (const f of fields) if (!t[f] || typeof t[f] !== 'string') err(`${where}: champ « ${f} » manquant dans ${p}`);
  return t;
};

// ---- Thèmes
const owner = new Map();
const orders = new Set();
for (const [id, t] of themes) {
  const w = `themes/${id}`;
  if (!Number.isInteger(t.order)) err(`${w}: order doit être un entier`);
  else if (orders.has(t.order)) err(`${w}: order ${t.order} déjà utilisé`);
  else orders.add(t.order);
  needText('theme-texts', id, ['title', 'summary'], w);
  const seen = new Set();
  for (const f of t.formulas ?? []) {
    if (!formulas.has(f)) { err(`${w}: formule inconnue « ${f} »`); continue; }
    if (seen.has(f)) err(`${w}: formule « ${f} » en double`);
    seen.add(f);
    if (owner.has(f)) err(`${w}: « ${f} » est déjà dans le thème « ${owner.get(f)} » (un seul thème principal par formule)`);
    else owner.set(f, id);
    if (formulas.get(f).status === 'published' && t.status !== 'published') warn(`${w}: contient la formule publiée « ${f} » mais le thème n'est pas publié`);
  }
  const lv = (t.formulas ?? []).filter((f) => formulas.has(f)).map((f) => formulas.get(f).level);
  if (lv.length && t.levels && (t.levels[0] !== Math.min(...lv) || t.levels[1] !== Math.max(...lv))) warn(`${w}: levels [${t.levels}] ne correspond pas aux formules ([${Math.min(...lv)}, ${Math.max(...lv)}])`);
}
for (const f of formulas.keys()) if (!owner.has(f)) err(`formulas/${f}: n'appartient à aucun thème`);

// ---- Parcours
for (const [id, p] of paths) {
  const w = `paths/${id}`;
  const t = needText('path-texts', id, ['title', 'summary'], w);
  if (!(p.steps?.length)) err(`${w}: aucune étape`);
  for (const s of p.steps ?? []) {
    if (!themes.has(s.id)) { err(`${w}: étape sur un thème inconnu « ${s.id} »`); continue; }
    if (t && !t.steps?.[s.id]?.title) err(`${w}: titre manquant pour l'étape « ${s.id} »`);
    for (const f of s.formulas ?? []) {
      if (!formulas.has(f)) err(`${w}/${s.id}: formule inconnue « ${f} »`);
      else if (owner.get(f) !== s.id) warn(`${w}/${s.id}: « ${f} » appartient au thème « ${owner.get(f)} »`);
    }
  }
}

// ---- Intentions
for (const [id, i] of intents) {
  const w = `intents/${id}`;
  needText('intent-texts', id, ['label', 'hint'], w);
  if ((i.formulas ?? []).length < 2) warn(`${w}: moins de 2 formules`);
  const seen = new Set();
  for (const f of i.formulas ?? []) {
    if (!formulas.has(f)) err(`${w}: formule inconnue « ${f} »`);
    if (seen.has(f)) err(`${w}: formule « ${f} » en double`);
    seen.add(f);
  }
}

for (const w of warnings) console.warn(`⚠  ${w}`);
for (const e of errors) console.error(`✖  ${e}`);
console.log(`\n${themes.size} thèmes · ${paths.size} parcours · ${intents.size} intentions · ${formulas.size} formules (${owner.size} classées)`);
console.log(`${errors.length} erreur(s), ${warnings.length} avertissement(s).`);
process.exit(errors.length ? 1 : 0);
