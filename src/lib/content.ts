import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join, basename, extname } from "node:path";
import YAML from "yaml";
import { DEFAULT_LANG } from "@/i18n/config";
import { rank as computeRank } from "@/lib/levels";
import {
  SECTION_KINDS,
  type SectionKind,
  type Subject,
  type Domain,
} from "@/data/taxonomy";
import { normalizeGraph, type GraphConfig } from "@/lib/graph";

const CONTENT_ROOT = join(process.cwd(), "src", "content");

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface FormulaLight {
  id: string;
  subject: Subject;
  domain: Domain;
  topics: string[];
  level: number;
  difficulty: number;
  stage?: number;
  rank?: number;
  latex: string;
  status: "draft" | "published";
  taxonomy?: { theme: string; subtheme?: string };
  kind?: "par-coeur" | "a-retrouver";
  tags?: string[];
  createdAt?: string;
}

export interface FormulaText {
  title: string;
  summary: string;
  aliases: string[];
  keywords: string[];
  variableNames: Record<string, string>;
  variantLabels: Record<string, string>;
  body: string; // corps MDX
}

export interface FormulaView extends FormulaLight {
  originYear?: number;
  variants: { id: string; latex: string }[];
  variables: { symbol: string; unit?: string }[];
  text: FormulaText | undefined;
  lang: string;
  isFallback: boolean;
  sections: { kind: SectionKind }[];
  body: string;
  exercises: ExerciseView[];
  prerequisites: FormulaLight[];
  related: FormulaLight[];
  confusedWith: FormulaLight[];
  graph: GraphConfig | undefined;
}

export interface ExerciseLight {
  id: string;
  subject: Subject;
  domain: Domain;
  level: number;
  difficulty: number;
  stage?: number;
  rank?: number;
  formulas: string[];
  kind: "numeric" | "qcm" | "open";
  estimatedMinutes: number;
  status: "draft" | "published";
  taxonomy?: { theme: string; subtheme?: string };
  tags?: string[];
  createdAt?: string;
}

export interface ExerciseText {
  title: string;
  statement: string;
  choices?: Record<string, string>;
  hints: string[];
  solution: string;
}

export interface ExerciseView extends ExerciseLight {
  text: ExerciseText | undefined;
  lang: string;
  isFallback: boolean;
  /** Réponse numérique attendue (tolerance normalisée à 0 si absente). */
  answer?: { value: number; tolerance: number; unit?: string };
  /** Choix QCM assemblés (libellés localisés) — uniquement pour kind === 'qcm'. */
  choices?: { id: string; label: string }[];
  correct?: string[];
  isMultiple: boolean;
}

// ---------------------------------------------------------------------------
// Lecteurs système de fichiers (même approche que scripts/check-content.mjs)
// ---------------------------------------------------------------------------

function list(dir: string, ext: string): string[] {
  return existsSync(dir)
    ? readdirSync(dir).filter((f) => extname(f) === ext)
    : [];
}

function readYaml(p: string): Record<string, unknown> {
  return YAML.parse(readFileSync(p, "utf8")) ?? {};
}

function readMdx(p: string): { data: Record<string, unknown>; body: string } {
  const raw = readFileSync(p, "utf8");
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: raw };
  return { data: YAML.parse(m[1]) ?? {}, body: m[2] };
}

// Données partagées (indépendantes de la langue)
export interface FormulaShared extends FormulaLight {
  originYear?: number;
  variants: { id: string; latex: string }[];
  variables: { symbol: string; unit?: string }[];
  prerequisites: string[];
  related: string[];
  confusedWith: string[];
  taxonomy?: { theme: string; subtheme?: string };
  kind?: "par-coeur" | "a-retrouver";
  tags?: string[];
  createdAt?: string;
  /** Valeur brute YAML : normalisée par normalizeGraph au moment de la vue. */
  graph: unknown;
}

interface ExerciseShared extends ExerciseLight {
  answer?: { value: number; tolerance: number; unit?: string };
  choices?: string[];
  correct?: string[];
}

let formulasById: Map<string, FormulaShared> | null = null;
function getFormulasShared(): Map<string, FormulaShared> {
  if (!formulasById) {
    formulasById = new Map();
    for (const f of list(join(CONTENT_ROOT, "formulas"), ".yaml")) {
      const id = basename(f, ".yaml");
      const d = readYaml(
        join(CONTENT_ROOT, "formulas", f),
      ) as unknown as FormulaShared;
      d.id = id;
      formulasById.set(id, d);
    }
  }
  return formulasById;
}

let exercisesById: Map<string, ExerciseShared> | null = null;
function getExercisesShared(): Map<string, ExerciseShared> {
  if (!exercisesById) {
    exercisesById = new Map();
    for (const f of list(join(CONTENT_ROOT, "exercises"), ".yaml")) {
      const id = basename(f, ".yaml");
      const d = readYaml(
        join(CONTENT_ROOT, "exercises", f),
      ) as unknown as ExerciseShared;
      d.id = id;
      exercisesById.set(id, d);
    }
  }
  return exercisesById;
}

// Index inversé : id de formule -> ids d'exercices qui y font référence
let exerciseIndex: Map<string, string[]> | null = null;
function getExerciseIndex(): Map<string, string[]> {
  if (!exerciseIndex) {
    exerciseIndex = new Map();
    for (const ex of getExercisesShared().values()) {
      for (const fid of ex.formulas) {
        const arr = exerciseIndex.get(fid) ?? [];
        arr.push(ex.id);
        exerciseIndex.set(fid, arr);
      }
    }
  }
  return exerciseIndex;
}
// ---------------------------------------------------------------------------
// Textes localisés avec repli sur 'fr'
// ---------------------------------------------------------------------------

function loadFormulaText(lang: string, id: string): FormulaText | undefined {
  const p = join(CONTENT_ROOT, "formula-texts", lang, `${id}.mdx`);
  if (!existsSync(p)) return undefined;
  const { data, body } = readMdx(p);
  return {
    title: String(data.title ?? ""),
    summary: String(data.summary ?? ""),
    aliases: Array.isArray(data.aliases) ? (data.aliases as string[]) : [],
    keywords: Array.isArray(data.keywords) ? (data.keywords as string[]) : [],
    variableNames:
      data.variableNames && typeof data.variableNames === "object"
        ? (data.variableNames as Record<string, string>)
        : {},
    variantLabels:
      data.variantLabels && typeof data.variantLabels === "object"
        ? (data.variantLabels as Record<string, string>)
        : {},
    body,
  };
}

function loadExerciseText(lang: string, id: string): ExerciseText | undefined {
  const p = join(CONTENT_ROOT, "exercise-texts", lang, `${id}.yaml`);
  if (!existsSync(p)) return undefined;
  const d = readYaml(p);
  return {
    title: String(d.title ?? ""),
    statement: String(d.statement ?? ""),
    choices:
      d.choices && typeof d.choices === "object"
        ? (d.choices as Record<string, string>)
        : undefined,
    hints: Array.isArray(d.hints) ? (d.hints as string[]) : [],
    solution: String(d.solution ?? ""),
  };
}

interface TextResult<T> {
  value: T | undefined;
  lang: string;
  isFallback: boolean;
}

function resolveText<T>(
  load: (lang: string) => T | undefined,
  lang: string,
): TextResult<T> {
  if (lang === DEFAULT_LANG) {
    return { value: load(DEFAULT_LANG), lang: DEFAULT_LANG, isFallback: false };
  }
  const direct = load(lang);
  if (direct) return { value: direct, lang, isFallback: false };
  const fallback = load(DEFAULT_LANG);
  return { value: fallback, lang: DEFAULT_LANG, isFallback: true };
}

const SECTION_RE = /<Section\s+kind="([a-z]+)"/g;

function detectSections(body: string): { kind: SectionKind }[] {
  const seen = new Set<SectionKind>();
  const out: { kind: SectionKind }[] = [];
  for (const m of body.matchAll(SECTION_RE)) {
    const k = m[1] as SectionKind;
    if (SECTION_KINDS.includes(k) && !seen.has(k)) {
      seen.add(k);
      out.push({ kind: k });
    }
  }
  return out;
}
function toFormulaLight(f: FormulaShared): FormulaLight {
  return {
    id: f.id,
    subject: f.subject,
    domain: f.domain,
    topics: f.topics,
    level: f.level,
    difficulty: f.difficulty,
    stage: f.stage,
    rank:
      f.stage && f.difficulty ? computeRank(f.stage, f.difficulty) : undefined,
    latex: f.latex,
    status: f.status,
    taxonomy: f.taxonomy,
    kind: f.kind,
    tags: f.tags,
    createdAt: f.createdAt,
  };
}

function buildFormulaView(
  f: FormulaShared,
  lang: string,
  index: Map<string, string[]>,
): FormulaView {
  const textResult = resolveText((l) => loadFormulaText(l, f.id), lang);
  const sections = detectSections(textResult.value?.body ?? "");
  const exerciseIds = index.get(f.id) ?? [];
  const exercises = exerciseIds
    .map((eid) => getExercisesShared().get(eid))
    .filter((e): e is ExerciseShared => !!e && (!isProd() || isPublished(e)))
    .map((e) => buildExerciseView(e, lang));
  const resolveRefs = (ids: string[] | undefined): FormulaLight[] =>
    (ids ?? [])
      .map((rid) => getFormulasShared().get(rid))
      .filter((r): r is FormulaShared => !!r && (!isProd() || isPublished(r)))
      .map(toFormulaLight);

  return {
    ...toFormulaLight(f),
    originYear: f.originYear,
    variants: f.variants,
    variables: f.variables,
    text: textResult.value,
    lang: textResult.lang,
    isFallback: textResult.isFallback,
    sections,
    body: textResult.value?.body ?? "",
    exercises,
    graph: normalizeGraph(f.graph),
    prerequisites: resolveRefs(f.prerequisites),
    related: resolveRefs(f.related),
    confusedWith: resolveRefs(f.confusedWith),
  };
}

function buildExerciseView(e: ExerciseShared, lang: string): ExerciseView {
  const textResult = resolveText((l) => loadExerciseText(l, e.id), lang);
  return {
    id: e.id,
    subject: e.subject,
    domain: e.domain,
    level: e.level,
    difficulty: e.difficulty,
    stage: e.stage,
    rank:
      e.stage && e.difficulty ? computeRank(e.stage, e.difficulty) : undefined,
    formulas: e.formulas,
    kind: e.kind,
    estimatedMinutes: e.estimatedMinutes ?? 3,
    status: e.status,
    text: textResult.value,
    lang: textResult.lang,
    isFallback: textResult.isFallback,
    answer: e.answer
      ? {
          value: e.answer.value,
          tolerance: e.answer.tolerance ?? 0,
          unit: e.answer.unit,
        }
      : undefined,
    choices:
      e.kind === "qcm" && e.choices
        ? e.choices.map((id) => ({
            id,
            label: textResult.value?.choices?.[id] ?? id,
          }))
        : undefined,
    correct: e.correct,
    isMultiple: (e.correct?.length ?? 0) > 1,
    taxonomy: e.taxonomy,
    tags: e.tags ?? [],
    createdAt: e.createdAt,
  };
}

function isPublished(d: { status: string }): boolean {
  return d.status === "published";
}

function isProd(): boolean {
  return (import.meta as { env?: { PROD?: boolean } }).env?.PROD === true;
}

// ---------------------------------------------------------------------------
// API publique
// ---------------------------------------------------------------------------

export function getFormulas(lang: string): FormulaView[] {
  const shared = getFormulasShared();
  const index = getExerciseIndex();
  const out: FormulaView[] = [];
  for (const f of shared.values()) {
    if (isProd() && !isPublished(f)) continue;
    out.push(buildFormulaView(f, lang, index));
  }
  return out;
}

export function getFormula(lang: string, id: string): FormulaView | undefined {
  const f = getFormulasShared().get(id);
  if (!f) return undefined;
  if (isProd() && !isPublished(f)) return undefined;
  return buildFormulaView(f, lang, getExerciseIndex());
}

export function getExercises(lang: string): ExerciseView[] {
  const out: ExerciseView[] = [];
  for (const e of getExercisesShared().values()) {
    if (isProd() && !isPublished(e)) continue;
    out.push(buildExerciseView(e, lang));
  }
  return out;
}

export function getExercise(
  lang: string,
  id: string,
): ExerciseView | undefined {
  const e = getExercisesShared().get(id);
  if (!e) return undefined;
  if (isProd() && !isPublished(e)) return undefined;
  return buildExerciseView(e, lang);
}

/** Titre localisé d'une formule (repli sur fr), sans construire la vue complète. */
export function getFormulaTitle(lang: string, id: string): string | undefined {
  return resolveText((l) => loadFormulaText(l, id), lang).value?.title;
}

/** Accès brut aux formules partagées (brouillons inclus hors prod) — utilisé par la génération de questions. */
export function getFormulasRaw(): FormulaShared[] {
  return [...getFormulasShared().values()];
}
// ---------------------------------------------------------------------------
// Symboles et vocabulaire (F1) : accès aux données + graphe formules<->symboles (F3)
// ---------------------------------------------------------------------------

type SymbolFamily = string;

export interface SymbolConfusion {
  symbol: string;
  note?: string;
}

export interface SymbolData {
  id: string;
  slug: string;
  previousSlugs: string[];
  glyph: string;
  latex: string;
  macros: string[];
  unicode: string;
  name: string;
  family: SymbolFamily;
  reading: string;
  aliases: string[];
  usage: string;
  examples: string[];
  confusions: SymbolConfusion[];
  related: string[];
  status: "draft" | "published";
  reviewed: boolean;
  source?: string;
  stage?: number;
  difficulty?: number;
}

export interface TermData {
  id: string;
  slug: string;
  previousSlugs: string[];
  term: string;
  definition: string;
  domain: Domain;
  related: string[];
  status: "draft" | "published";
  reviewed: boolean;
}

export interface SymbolNeighborRef {
  id: string;
  slug: string;
  name: string;
  family: SymbolFamily;
}

// Ordre des familles (F1) : clé de tri de getAdjacentSymbols. Fait écho à SYMBOL_FAMILIES.
const SYMBOL_FAMILY_ORDER = [
  "operateurs",
  "relations",
  "ensembles",
  "logique",
  "analyse",
  "geometrie",
  "grec",
  "probabilites",
  "fonctions",
];

/** Normalisation texte pour la recherche (minuscules + accents repliés). */
function accentFold(text: string): string {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

let symbolsById: Map<string, SymbolData> | null = null;
function getSymbolsShared(): Map<string, SymbolData> {
  if (!symbolsById) {
    symbolsById = new Map();
    for (const f of list(join(CONTENT_ROOT, "symbols"), ".yaml")) {
      const id = basename(f, ".yaml");
      const d = readYaml(join(CONTENT_ROOT, "symbols", f)) as Record<
        string,
        unknown
      >;
      const sym: SymbolData = {
        id,
        slug: typeof d.slug === "string" && d.slug ? d.slug : id,
        previousSlugs: Array.isArray(d.previousSlugs)
          ? (d.previousSlugs as string[])
          : [],
        glyph: String(d.glyph ?? ""),
        latex: String(d.latex ?? ""),
        macros: Array.isArray(d.macros) ? (d.macros as string[]) : [],
        unicode: String(d.unicode ?? ""),
        name: String(d.name ?? ""),
        family: String(d.family ?? ""),
        reading: String(d.reading ?? ""),
        aliases: Array.isArray(d.aliases) ? (d.aliases as string[]) : [],
        usage: String(d.usage ?? ""),
        examples: Array.isArray(d.examples) ? (d.examples as string[]) : [],
        confusions: Array.isArray(d.confusions)
          ? (d.confusions as SymbolConfusion[])
          : [],
        related: Array.isArray(d.related) ? (d.related as string[]) : [],
        status: d.status === "published" ? "published" : "draft",
        reviewed: d.reviewed === true,
        source: typeof d.source === "string" ? d.source : undefined,
        stage: typeof d.stage === "number" ? d.stage : undefined,
        difficulty: typeof d.difficulty === "number" ? d.difficulty : undefined,
      };
      symbolsById.set(id, sym);
    }
  }
  return symbolsById;
}

let termsById: Map<string, TermData> | null = null;
function getTermsShared(): Map<string, TermData> {
  if (!termsById) {
    termsById = new Map();
    for (const f of list(join(CONTENT_ROOT, "terms"), ".yaml")) {
      const id = basename(f, ".yaml");
      const d = readYaml(join(CONTENT_ROOT, "terms", f)) as Record<
        string,
        unknown
      >;
      const term: TermData = {
        id,
        slug: typeof d.slug === "string" && d.slug ? d.slug : id,
        previousSlugs: Array.isArray(d.previousSlugs)
          ? (d.previousSlugs as string[])
          : [],
        term: String(d.term ?? ""),
        definition: String(d.definition ?? ""),
        domain: String(d.domain ?? "") as Domain,
        related: Array.isArray(d.related) ? (d.related as string[]) : [],
        status: d.status === "published" ? "published" : "draft",
        reviewed: d.reviewed === true,
      };
      termsById.set(id, term);
    }
  }
  return termsById;
}

function resolveSymbol(slugOrId: string): SymbolData | undefined {
  for (const s of getSymbolsShared().values()) {
    if (
      s.id === slugOrId ||
      s.slug === slugOrId ||
      s.previousSlugs.includes(slugOrId)
    ) {
      return s;
    }
  }
  return undefined;
}

/** Les symboles publiés (en prod), brouillons inclus hors prod. */
export function getSymbols(): SymbolData[] {
  return [...getSymbolsShared().values()].filter(
    (s) => !isProd() || isPublished(s),
  );
}

export function getSymbol(slugOrId: string): SymbolData | undefined {
  const s = resolveSymbol(slugOrId);
  if (!s) return undefined;
  if (isProd() && !isPublished(s)) return undefined;
  return s;
}

/**
 * Redirection F14 : renvoie le slug canonique si `from` est un ancien slug
 * (previousSlugs), sinon undefined.
 */
export function getSymbolRedirect(from: string): string | undefined {
  const s = resolveSymbol(from);
  if (!s) return undefined;
  if (s.id === from || s.slug === from) return undefined;
  return s.slug;
}

export interface SymbolListFilter {
  family?: SymbolFamily;
  stage?: number;
  text?: string;
}

export function listSymbols(filter: SymbolListFilter = {}): SymbolData[] {
  const q = filter.text ? accentFold(filter.text).toLowerCase() : "";
  return getSymbols().filter((s) => {
    if (filter.family && s.family !== filter.family) return false;
    if (filter.stage !== undefined && s.stage !== filter.stage) return false;
    if (q) {
      const hay = [
        s.name,
        s.reading,
        ...s.aliases,
        s.glyph,
        s.latex,
        ...s.macros,
      ].join(" ");
      if (!accentFold(hay).toLowerCase().includes(q)) return false;
    }
    return true;
  });
}

/** Paramètres statiques (getStaticPaths) des pages /symboles/{slug}. */
export function getSymbolPages(): { slug: string }[] {
  return getSymbols().map((s) => ({ slug: s.slug }));
}

export function getAdjacentSymbols(slugOrId: string): {
  prev: SymbolNeighborRef | undefined;
  next: SymbolNeighborRef | undefined;
} {
  const ordered = [...getSymbols()].sort((a, b) => {
    let fa = SYMBOL_FAMILY_ORDER.indexOf(a.family);
    let fb = SYMBOL_FAMILY_ORDER.indexOf(b.family);
    if (fa === -1) fa = Number.MAX_SAFE_INTEGER;
    if (fb === -1) fb = Number.MAX_SAFE_INTEGER;
    if (fa !== fb) return fa - fb;
    return a.name.localeCompare(b.name, "fr");
  });
  const idx = ordered.findIndex(
    (s) =>
      s.id === slugOrId ||
      s.slug === slugOrId ||
      s.previousSlugs.includes(slugOrId),
  );
  if (idx < 0) return { prev: undefined, next: undefined };
  const toRef = (s: SymbolData): SymbolNeighborRef => ({
    id: s.id,
    slug: s.slug,
    name: s.name,
    family: s.family,
  });
  return {
    prev: idx > 0 ? toRef(ordered[idx - 1]) : undefined,
    next:
      idx >= 0 && idx < ordered.length - 1
        ? toRef(ordered[idx + 1])
        : undefined,
  };
}

export function listTerms(): TermData[] {
  return [...getTermsShared().values()].filter(
    (t) => !isProd() || isPublished(t),
  );
}

export function getTerm(slugOrId: string): TermData | undefined {
  for (const t of getTermsShared().values()) {
    if (
      t.id === slugOrId ||
      t.slug === slugOrId ||
      t.previousSlugs.includes(slugOrId)
    ) {
      if (isProd() && !isPublished(t)) return undefined;
      return t;
    }
  }
  return undefined;
}

// ---------------------------------------------------------------------------
// Graphe formules <-> symboles (F3) : liaison par macro LaTeX.
// ---------------------------------------------------------------------------

const LATEX_CMD_RE = /\\[a-zA-Z]+/g;

/** Ensembles des commandes LaTeX (ex. "\\sum") présentes dans un texte. */
function extractLatexCommands(latex: string): Set<string> {
  const set = new Set<string>();
  for (const m of String(latex ?? "").matchAll(LATEX_CMD_RE)) set.add(m[0]);
  return set;
}

function formulaCommands(f: FormulaShared): Set<string> {
  const set = extractLatexCommands(f.latex);
  for (const v of f.variants ?? [])
    for (const c of extractLatexCommands(v.latex)) set.add(c);
  return set;
}

function symbolMacroCommands(s: SymbolData): Set<string> {
  const set = new Set<string>();
  for (const m of s.macros ?? []) {
    const b = String(m).match(LATEX_CMD_RE);
    if (b) set.add(b[0]);
  }
  return set;
}

/** Symboles liés à une formule (leurs macros apparaissent dans son LaTeX / ses variantes). */
export function getSymbolsForFormula(id: string): SymbolData[] {
  const f = getFormulasShared().get(id);
  if (!f) return [];
  const cmds = formulaCommands(f);
  return getSymbols().filter((s) => {
    const bases = symbolMacroCommands(s);
    return bases.size > 0 && [...cmds].some((c) => bases.has(c));
  });
}

/** Formules liées à un symbole (inverse). Vide si le symbole (ou ses macros) n'apparaît nulle part. */
export function getFormulasForSymbol(slugOrId: string): FormulaLight[] {
  const s = resolveSymbol(slugOrId);
  if (!s) return [];
  const bases = symbolMacroCommands(s);
  if (bases.size === 0) return [];
  const out: FormulaLight[] = [];
  for (const f of getFormulasShared().values()) {
    if (isProd() && !isPublished(f)) continue;
    const cmds = formulaCommands(f);
    if ([...bases].some((b) => cmds.has(b))) out.push(toFormulaLight(f));
  }
  return out;
}
