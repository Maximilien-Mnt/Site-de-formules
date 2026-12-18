// Vérification des réponses de questions — logique pure, sans DOM, testée par
// src/lib/question-check.test.ts.
// Formats numériques acceptés : voir parseNumericInput (virgule française,
// point, espaces, signe moins typographique − U+2212, fractions, milliers).
import { parseNumericInput } from "@/lib/exercise-check";
import type { Question } from "@/lib/schemas";

export type CheckResult = {
  correct: boolean;
  /** Représentation canonique de la saisie (nombre formaté à la chaîne pour le numeric). */
  normalizedGiven: string;
  /** Identifiant de l'option choisie (QCM uniquement). */
  matchedOptionId?: string;
};

function numericValue(
  raw: string,
):
  | { ok: true; value: number; canonical: string }
  | { ok: false; canonical: string } {
  const r = parseNumericInput(raw);
  if (!r.ok) return { ok: false, canonical: raw.trim() };
  return {
    ok: true,
    value: (r as { value: number }).value,
    canonical: String((r as { value: number }).value),
  };
}

/**
 * Corrige une réponse à une question.
 * - mcq : `given` est l'identifiant de l'option sélectionnée.
 * - numeric : `given` est la chaîne brute saisie (3,5 / 3.5 / espaces / − tolérés).
 * - expression : non vérifiable automatiquement → correct: false.
 */
export function checkAnswer(question: Question, given: unknown): CheckResult {
  if (question.type === "mcq") {
    const id = typeof given === "string" ? given : "";
    const option = question.options?.find((o) => o.id === id);
    const result: CheckResult = {
      correct: Boolean(option?.correct),
      normalizedGiven: id,
    };
    if (option) result.matchedOptionId = option.id;
    return result;
  }

  // numeric
  const raw = typeof given === "string" ? given : String(given ?? "");
  const parsed = numericValue(raw);
  const answer = question.answer;
  if (!parsed.ok || !answer || answer.type !== "numeric") {
    return {
      correct: false,
      normalizedGiven: parsed.ok ? parsed.canonical : raw.trim(),
    };
  }

  const { value } = answer;
  const tolerance = answer.tolerance;
  let within: boolean;
  if (tolerance?.abs !== undefined) {
    within = Math.abs(parsed.value - value) <= tolerance.abs;
  } else if (tolerance?.rel !== undefined) {
    within = Math.abs(parsed.value - value) <= tolerance.rel * Math.abs(value);
  } else {
    within = parsed.value === value;
  }
  return { correct: within, normalizedGiven: parsed.canonical };
}
