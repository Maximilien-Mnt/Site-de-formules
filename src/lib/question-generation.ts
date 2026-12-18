// Génération de questions à partir des formules — logique pure, sans DOM,
// testée par src/lib/question-generation.test.ts.
// Aucune variante n'est inventée par mutation : les distracteurs sont des
// formules existantes du même thème / sous-thème, de rang le plus proche.
import { getFormulasRaw } from "@/lib/content";
import { rank as computeRank, type Stage, type Difficulty } from "@/lib/levels";
import type { Question } from "@/lib/schemas";

const INVERSE_RELATIONS = new Set(["inverse-of", "special-case-of"]);

export interface FormulaPoolEntry {
  id: string;
  latex: string;
  title: string;
  theme: string;
  subtheme?: string;
  level: number;
  difficulty: number;
  stage?: number;
  related: { id: string; relation: string }[];
}

function normalizeLatex(latex: string): string {
  return String(latex ?? "")
    .replace(/\s+/g, "")
    .toLowerCase();
}

function formulaRank(entry: {
  level: number;
  difficulty: number;
  stage?: number;
}): number {
  if (entry.stage && entry.difficulty)
    return computeRank(entry.stage as Stage, entry.difficulty as Difficulty);
  return (entry.level - 1) * 7 + entry.difficulty;
}

/**
 * Construit le pool de formules utilisables comme distracteurs depuis le
 * contenu brut. Chaque entrée porte son thème, sous-thème, rang et relations.
 */
export function buildFormulaPool(): FormulaPoolEntry[] {
  return getFormulasRaw().map((f) => ({
    id: f.id,
    latex: f.latex,
    title: f.id,
    theme: f.taxonomy?.theme ?? "",
    subtheme: f.taxonomy?.subtheme,
    level: f.level,
    difficulty: f.difficulty,
    stage: f.stage,
    related: ((f.related ?? []) as unknown as { id: string; relation: string }[]).map(
      (r) => ({
        id: typeof r === "string" ? r : r.id,
        relation: typeof r === "string" ? "see-also" : r.relation,
      }),
    ),
  }));
}

/**
 * Produit une question MCQ « Quelle expression correspond à {titre} ? » avec
 * 1 bonne option (le LaTeX de la formule) et 3 distracteurs choisis parmi les
 * formules du même thème ou sous-thème, de rang le plus proche.
 *
 * Exclusions : la formule elle-même, les formules liées par inverse-of ou
 * special-case-of, et toute formule dont le LaTeX normalisé est identique.
 * Déterministe avec le rng injectable. Retourne undefined si moins de 3
 * distracteurs disponibles.
 */
export function generateFormulaQuestions(
  formula: FormulaPoolEntry,
  graph: FormulaPoolEntry[],
  rng: () => number,
): Question | undefined {
  const sourceRank = formulaRank(formula);
  const sourceNormalized = normalizeLatex(formula.latex);

  const excluded = new Set<string>([formula.id]);
  for (const rel of formula.related ?? []) {
    if (INVERSE_RELATIONS.has(rel.relation)) excluded.add(rel.id);
  }

  const candidates = graph.filter((f) => {
    if (f.id === formula.id) return false;
    if (excluded.has(f.id)) return false;
    if (normalizeLatex(f.latex) === sourceNormalized) return false;
    // Même thème OU même sous-thème (le sous-thème ne compte que s'il est défini des deux côtés).
    const sameTheme = f.theme === formula.theme
    const sameSubtheme =
      f.subtheme !== undefined && f.subtheme === formula.subtheme
    if (!sameTheme && !sameSubtheme) return false;
    return true;
  });

  if (candidates.length < 3) return undefined;

  // Regroupe par distance de rang, puis mélange chaque bloc déterministement.
  const byDistance = new Map<number, FormulaPoolEntry[]>();
  for (const c of candidates) {
    const d = Math.abs(formulaRank(c) - sourceRank);
    const arr = byDistance.get(d) ?? [];
    arr.push(c);
    byDistance.set(d, arr);
  }

  const pool: FormulaPoolEntry[] = [];
  for (const d of [...byDistance.keys()].sort((a, b) => a - b)) {
    const block = [...byDistance.get(d)!];
    for (let i = block.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [block[i], block[j]] = [block[j], block[i]];
    }
    pool.push(...block);
    if (pool.length >= 3) break;
  }
  const distractors = pool.slice(0, 3);

  const options = [
    { id: "a", content: formula.latex, correct: true },
    {
      id: "b",
      content: distractors[0].latex,
      correct: false,
      whyWrong: `C'est la formule ${distractors[0].title}.`,
    },
    {
      id: "c",
      content: distractors[1].latex,
      correct: false,
      whyWrong: `C'est la formule ${distractors[1].title}.`,
    },
    {
      id: "d",
      content: distractors[2].latex,
      correct: false,
      whyWrong: `C'est la formule ${distractors[2].title}.`,
    },
  ];

  const shuffled = [...options];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return {
    id: `generated-${formula.id}`,
    slug: `generated-${formula.id}`,
    previousSlugs: [],
    subject: "math",
    stage: formula.level,
    difficulty: formula.difficulty,
    tags: [],
    reviewed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    type: "mcq",
    prompt: `Quelle expression correspond à ${formula.title} ?`,
    options: shuffled.map((o) => ({
      id: o.id,
      content: o.content,
      correct: o.correct,
      whyWrong: o.whyWrong,
    })),
    explanation: [`${formula.title} : ${formula.latex}`],
    hints: ["", "", ""],
    pitfall: undefined,
    formulas: [{ id: formula.id, role: "main" }],
    taxonomy: { theme: formula.theme, subtheme: formula.subtheme },
    source: "generated",
  };
}

/**
 * Transforme un exercice numérique en question numeric (mêmes indices, piège
 * et explication). Retourne undefined si l'exercice n'est pas numérique ou
 * ne déclare pas de réponse numérique.
 */
export function exerciseToQuestion(
  exercise: {
    id: string;
    kind: string;
    answer?: { value: number; tolerance?: number; unit?: string };
    formulas: { id: string; role: "main" | "support" }[];
    taxonomy?: { theme: string; subtheme?: string };
  },
  text: { statement: string; hints: string[]; solution: string },
): Question | undefined {
  if (exercise.kind !== "numeric") return undefined;
  const answer = exercise.answer;
  if (!answer) return undefined;

  // Indices : exactement 3 entrées (certaines peuvent être vides).
  const hints = (text.hints ?? []).slice(0, 3);
  while (hints.length < 3) hints.push("");

  // Explication : découpe la solution en paragraphes non vides.
  const explanation = text.solution
    .split(/\n\s*\n/)
    .filter((p) => p.trim().length > 0);
  if (explanation.length === 0) explanation.push(text.solution);

  return {
    id: `exercise-${exercise.id}`,
    slug: `exercise-${exercise.id}`,
    previousSlugs: [],
    subject: "math",
    stage: 1,
    difficulty: 1,
    tags: [],
    reviewed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    type: "numeric",
    prompt: text.statement,
    options: undefined,
    answer: {
      type: "numeric",
      value: answer.value,
      tolerance: { abs: answer.tolerance ?? 0 },
      unit: answer.unit,
    },
    explanation,
    hints,
    pitfall: undefined,
    formulas: exercise.formulas,
    taxonomy: exercise.taxonomy ?? { theme: 'inconnu', subtheme: undefined },
    source: "exercise",
  };
}
