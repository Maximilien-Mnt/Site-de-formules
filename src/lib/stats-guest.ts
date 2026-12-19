// Lecteurs de journaux invités (localStorage) — équivalent TypeScript des vues SQL
// pour les utilisateurs non connectés. Lecture seule, try/catch (stockage indisponible
// → journal vide, l'application reste utilisable). Clés versionnées.

import type { QuizAnswerLog, QuizStatsInput, ProfileStatsInput, DailyActivityLog, MasteryLog, MasteryDailyLog, GoalLog } from './stats';

const LS = {
  QUIZ_ANSWERS: 'formulo:g:quiz-answers:v1',
  MASTERY: 'formulo:g:mastery:v1',
  MASTERY_DAILY: 'formulo:g:mastery-daily:v1',
  DAILY_ACTIVITY: 'formulo:g:daily-activity:v1',
  GOALS: 'formulo:g:goals:v1',
} as const;

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function readQuizAnswers(): QuizAnswerLog[] {
  return readJson<QuizAnswerLog[]>(LS.QUIZ_ANSWERS, []);
}

export function readMastery(): MasteryLog[] {
  return readJson<MasteryLog[]>(LS.MASTERY, []);
}

export function readMasteryDaily(): MasteryDailyLog[] {
  return readJson<MasteryDailyLog[]>(LS.MASTERY_DAILY, []);
}

export function readDailyActivity(): DailyActivityLog[] {
  return readJson<DailyActivityLog[]>(LS.DAILY_ACTIVITY, []);
}

export function readGoals(): GoalLog[] {
  return readJson<GoalLog[]>(LS.GOALS, []);
}

/** Construit l'input de stats quiz depuis les journaux invités. */
export function buildQuizStatsInput(now?: Date): QuizStatsInput {
  return {
    answers: readQuizAnswers(),
    now,
  };
}

/** Construit l'input de stats profil depuis les journaux invités. */
export function buildProfileStatsInput(now?: Date): ProfileStatsInput {
  return {
    mastery: readMastery(),
    masteryDaily: readMasteryDaily(),
    activity: readDailyActivity(),
    goals: readGoals(),
    now,
  };
}
