// Score et fin de session de quiz — logique pure, sans DOM, testable avec Vitest.
//
// Définitions :
// - bonne réponse sans indice : correct && firstAttempt && hintsUsed === 0
// - correct = bonnes sans indice / total des questions répondues
// - scorePondere = somme des rangs des bonnes sans indice / somme des rangs de toutes les questions (entre 0 et 1)
// - niveauAtteint = rang maximal d'une bonne réponse du premier coup (indice autorisé)
// - durée en secondes

import type { SessionState, PoolQuestion } from './quiz';

export interface SessionAnswer {
  questionId: string;
  correct: boolean;
  firstAttempt: boolean;
  hintsUsed: number;
  timestamp: number;
}

export interface SessionScore {
  scoreCorrect: number;
  scoreTotal: number;
  percentage: number;
  /** Somme des rangs des bonnes sans indice / somme des rangs de toutes les questions (0-1). */
  scorePondere: number | null;
  /** Rang maximal d'une bonne réponse du premier coup. */
  niveauAtteint: number | null;
  durationS: number | null;
  rankStart: number | null;
  rankEnd: number | null;
}

export interface SessionFinishResult {
  score: SessionScore;
  durationMinutes: number;
  completedAt: string;
}

/** Calcule le score d'une session à partir du plan et des réponses. */
export function sessionScore(
  plan: PoolQuestion[],
  answers: Record<string, SessionAnswer>,
  startedAt: number,
  endedAt: number,
): SessionScore {
  const answered = Object.values(answers);
  const total = answered.length;
  const correctCount = answered.filter((a) => a.correct && a.firstAttempt && a.hintsUsed === 0).length;
  const percentage = total > 0 ? Math.round((correctCount / total) * 100) : 0;

  let rankSumAll = 0;
  let rankSumCorrect = 0;
  let maxCorrectRank: number | null = null;
  let rankedQuestions = 0;

  for (const a of answered) {
    const q = plan.find((p) => p.id === a.questionId);
    const rank = q?.rank ?? null;
    if (rank === null) continue;
    rankedQuestions++;
    rankSumAll += rank;
    if (a.correct && a.firstAttempt) {
      rankSumCorrect += rank;
      if (maxCorrectRank === null || rank > maxCorrectRank) maxCorrectRank = rank;
    }
  }

  const scorePondere = rankedQuestions > 0 ? rankSumCorrect / rankSumAll : null;
  const durationS = endedAt >= startedAt ? Math.round((endedAt - startedAt) / 1000) : null;
  const first = plan[0];
  const last = plan[plan.length - 1];

  return {
    scoreCorrect: correctCount,
    scoreTotal: total,
    percentage,
    scorePondere: scorePondere !== null ? Math.round(scorePondere * 1000) / 1000 : null,
    niveauAtteint: maxCorrectRank,
    durationS,
    rankStart: first?.rank ?? null,
    rankEnd: last?.rank ?? null,
  };
}

/** Termine une session et renvoie le résultat complet (champs DB : score_correct, score_total, rank_start, rank_end, duration_s). */
export function finish(state: SessionState): SessionFinishResult {
  const endedAt = Date.now();
  const score = sessionScore(state.plan, answersOf(state), state.timestamps.started, endedAt);
  const durationMinutes = score.durationS !== null ? Math.round(score.durationS / 60) : 0;

  return {
    score,
    durationMinutes,
    completedAt: new Date(endedAt).toISOString(),
  };
}

/** Normalise les réponses de l'état de session (forme { questionId -> {correct, hint, timestamp} }). */
function answersOf(state: SessionState): Record<string, SessionAnswer> {
  const out: Record<string, SessionAnswer> = {};
  for (const [questionId, value] of Object.entries(state.answers)) {
    out[questionId] = {
      questionId,
      correct: Boolean(value.correct),
      firstAttempt: value.firstAttempt ?? true,
      hintsUsed: value.hintsUsed ?? (value.hint ? 1 : 0),
      timestamp: value.timestamp ?? 0,
    };
  }
  return out;
}

export type { SessionScore, SessionFinishResult };
