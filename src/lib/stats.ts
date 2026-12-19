// Moteur pur de statistiques (quiz + profil) — sans DOM, testable avec Vitest.
// Toutes les fonctions prennent les journaux en paramètre et `now` pour l'heure de référence.
// Période : '7d' | '30d' | 'all'. Sans données → null + indicateur empty.

import { dayKey, getStreak, shiftDay } from './progress';

export type Period = '7d' | '30d' | 'all';
export type MasteryLevel = 0 | 1 | 2 | 3 | 4;

// ---------------------------------------------------------------------------
// Types d'entrée (journaux)
// ---------------------------------------------------------------------------

export interface QuizAnswerLog {
  id: string;
  sessionId: string;
  questionId: string;
  formulaId?: string;
  themeId?: string;
  stage?: number;
  difficulty?: number;
  rank?: number;
  correct: boolean;
  firstAttempt: boolean;
  hintsUsed: number;
  timeMs?: number;
  answeredAt: string; // ISO
}

export interface QuizQuestionInfo {
  id: string;
  formulaId?: string;
  themeId?: string;
  stage?: number;
  difficulty?: number;
  rank?: number;
}

export interface QuizStatsInput {
  answers: QuizAnswerLog[];
  questions?: Record<string, QuizQuestionInfo>; // id -> info pour rang/niveau/difficulté/theme
  now?: Date;
  /** Fonction de jour-clef locale (défaut : fuseau système). */
  localeDate?: (iso: string) => string;
}

export interface SessionScoreLite {
  sessionId: string;
  date: string;
  score: number; // 0-100
}

export interface QuizStats {
  empty: boolean;
  bestScore: { value: number; sessionId: string } | null;
  averageScore: number | null; // 0-100
  /** Rang maximal d'une bonne réponse du premier coup (indice autorisé). */
  niveauAtteint: number | null;
  /** Somme des rangs des bonnes sans indice / somme des rangs de toutes les questions (0-1). */
  scorePondere: number | null;
  evolutionBySession: SessionScoreLite[];
  accuracyByTheme: { theme: string | null; correct: number; total: number; pct: number | null }[];
  accuracyByLevel: { level: number; correct: number; total: number; pct: number | null }[];
  accuracyByDifficulty: { difficulty: number; correct: number; total: number; pct: number | null }[];
  avgTimeMsPerQuestion: number | null;
  avgTimeMsByQuestion: { questionId: string; avgMs: number; count: number }[];
  errorDistributionByTheme: { theme: string | null; errors: number; total: number; pct: number | null }[];
  mostFailedFormulas: { formulaId: string; responses: number; errors: number; errorRate: number }[];
  timeByDay: { date: string; seconds: number }[];
}

// ---------------------------------------------------------------------------
// Helpers privés
// ---------------------------------------------------------------------------

function defaultLocaleDate(iso: string): string {
  return iso.slice(0, 10); // 'YYYY-MM-DD' (UTC date part, stable pour le découpage par période)
}

function isWithinPeriod(iso: string, period: Period, now: Date, localeDate: (iso: string) => string): boolean {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return false;
  const day = localeDate(iso);
  const nowDay = dayKey(now);
  const nowMs = now.getTime();
  if (period === 'all') return true;
  const days = period === '7d' ? 7 : 30;
  const start = new Date(now);
  start.setDate(start.getDate() - (days - 1));
  const startDay = dayKey(start);
  // Comparaison de jours-clefs : inclut le jour courant et les `days-1` jours précédents.
  return day >= startDay && day <= nowDay;
}

function firstTryCorrect(a: QuizAnswerLog): boolean {
  return a.correct && a.firstAttempt && a.hintsUsed === 0;
}

// ---------------------------------------------------------------------------
// Quiz
// ---------------------------------------------------------------------------

export function quizStats(input: QuizStatsInput): QuizStats {
  const answers = input.answers;
  const now = input.now ?? new Date();
  const localeDate = input.localeDate ?? defaultLocaleDate;
  const questions = input.questions ?? {};

  const empty = answers.length === 0;
  if (empty) {
    return {
      empty: true,
      bestScore: null,
      averageScore: null,
      evolutionBySession: [],
      accuracyByTheme: [],
      accuracyByLevel: [],
      accuracyByDifficulty: [],
      avgTimeMsPerQuestion: null,
      avgTimeMsByQuestion: [],
      errorDistributionByTheme: [],
      mostFailedFormulas: [],
      timeByDay: [],
    };
  }

  const periodAnswers = answers.filter((a) => isWithinPeriod(a.answeredAt, 'all', now, localeDate));
  const relevant = periodAnswers.length > 0 ? periodAnswers : answers;

  // --- Score par session ---
  const bySession = new Map<string, { correct: number; total: number }>();
  const sessionFirstSeen = new Map<string, string>();
  for (const a of relevant) {
    const agg = bySession.get(a.sessionId) ?? { correct: 0, total: 0 };
    agg.total++;
    if (firstTryCorrect(a)) agg.correct++;
    bySession.set(a.sessionId, agg);
    if (!sessionFirstSeen.has(a.sessionId)) sessionFirstSeen.set(a.sessionId, a.answeredAt);
  }

  const evolution: SessionScoreLite[] = [];
  let best: { value: number; sessionId: string } | null = null;
  let sumScore = 0;
  for (const [sessionId, agg] of bySession.entries()) {
    const score = agg.total > 0 ? Math.round((agg.correct / agg.total) * 100) : 0;
    evolution.push({ sessionId, date: sessionFirstSeen.get(sessionId) ?? '', score });
    sumScore += score;
    if (best === null || score > best.value) best = { value: score, sessionId };
  }
  evolution.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  const averageScore = evolution.length > 0 ? Math.round(sumScore / evolution.length) : null;

  // --- Précision par thème / niveau / difficulté ---
  const themeMap = new Map<string | null, { correct: number; total: number }>();
  const levelMap = new Map<number, { correct: number; total: number }>();
  const difficultyMap = new Map<number, { correct: number; total: number }>();
  const errorThemeMap = new Map<string | null, { errors: number; total: number }>();

  for (const a of relevant) {
    const theme = questions[a.questionId]?.themeId ?? a.themeId ?? null;
    const level = questions[a.questionId]?.stage ?? undefined;
    const difficulty = questions[a.questionId]?.difficulty ?? undefined;

    const t = themeMap.get(theme) ?? { correct: 0, total: 0 };
    t.total++;
    if (firstTryCorrect(a)) t.correct++;
    themeMap.set(theme, t);

    const e = errorThemeMap.get(theme) ?? { errors: 0, total: 0 };
    e.total++;
    if (!firstTryCorrect(a)) e.errors++;
    errorThemeMap.set(theme, e);

    if (level !== undefined) {
      const l = levelMap.get(level) ?? { correct: 0, total: 0 };
      l.total++;
      if (firstTryCorrect(a)) l.correct++;
      levelMap.set(level, l);
    }
    if (difficulty !== undefined) {
      const d = difficultyMap.get(difficulty) ?? { correct: 0, total: 0 };
      d.total++;
      if (firstTryCorrect(a)) d.correct++;
      difficultyMap.set(difficulty, d);
    }
  }

  const accuracyByTheme = Array.from(themeMap.entries()).map(([theme, v]) => ({
    theme,
    correct: v.correct,
    total: v.total,
    pct: v.total > 0 ? Math.round((v.correct / v.total) * 100) : null,
  }));
  accuracyByTheme.sort((a, b) => (a.theme ?? '') < (b.theme ?? '') ? -1 : (a.theme ?? '') > (b.theme ?? '') ? 1 : 0);

  const accuracyByLevel = Array.from(levelMap.entries()).map(([level, v]) => ({
    level,
    correct: v.correct,
    total: v.total,
    pct: v.total > 0 ? Math.round((v.correct / v.total) * 100) : null,
  })).sort((a, b) => a.level - b.level);

  const accuracyByDifficulty = Array.from(difficultyMap.entries()).map(([difficulty, v]) => ({
    difficulty,
    correct: v.correct,
    total: v.total,
    pct: v.total > 0 ? Math.round((v.correct / v.total) * 100) : null,
  })).sort((a, b) => a.difficulty - b.difficulty);

  const errorDistributionByTheme = Array.from(errorThemeMap.entries()).map(([theme, v]) => ({
    theme,
    errors: v.errors,
    total: v.total,
    pct: v.total > 0 ? Math.round((v.errors / v.total) * 100) : null,
  })).sort((a, b) => b.pct! - a.pct!);

  // --- Temps ---
  const timed = relevant.filter((a) => typeof a.timeMs === 'number');
  const avgTimeMsPerQuestion = timed.length > 0 ? Math.round(timed.reduce((s, a) => s + (a.timeMs ?? 0), 0) / timed.length) : null;

  const qTime = new Map<string, { sum: number; count: number }>();
  for (const a of timed) {
    const e = qTime.get(a.questionId) ?? { sum: 0, count: 0 };
    e.sum += a.timeMs ?? 0;
    e.count++;
    qTime.set(a.questionId, e);
  }
  const avgTimeMsByQuestion = Array.from(qTime.entries()).map(([questionId, v]) => ({
    questionId,
    avgMs: Math.round(v.sum / v.count),
    count: v.count,
  })).sort((a, b) => b.avgMs - a.avgMs);

  // --- Formules les plus ratées (≥ 3 réponses) ---
  const formulaMap = new Map<string, { responses: number; errors: number }>();
  for (const a of relevant) {
    const fid = a.formulaId ?? a.questionId;
    const e = formulaMap.get(fid) ?? { responses: 0, errors: 0 };
    e.responses++;
    if (!firstTryCorrect(a)) e.errors++;
    formulaMap.set(fid, e);
  }
  const mostFailedFormulas = Array.from(formulaMap.entries())
    .filter(([, v]) => v.responses >= 3)
    .map(([formulaId, v]) => ({
      formulaId,
      responses: v.responses,
      errors: v.errors,
      errorRate: v.responses > 0 ? Math.round((v.errors / v.responses) * 100) : 0,
    }))
    .sort((a, b) => b.errorRate - a.errorRate || b.responses - a.responses);

  // --- Temps passé par jour ---
  const daySeconds = new Map<string, number>();
  for (const a of relevant) {
    const day = localeDate(a.answeredAt);
    daySeconds.set(day, (daySeconds.get(day) ?? 0) + (a.timeMs ?? 0) / 1000);
  }
  const timeByDay = Array.from(daySeconds.entries()).map(([date, seconds]) => ({ date, seconds: Math.round(seconds) })).sort((a, b) => (a.date < b.date ? -1 : 1));

  // --- Niveau atteint : rang max d'une bonne réponse du premier coup ---
  let maxCorrectRank: number | null = null;
  // --- scorePondere ---
  let rankSumCorrect = 0;
  let rankSumAll = 0;
  let rankedCount = 0;
  for (const a of relevant) {
    const rank = questions[a.questionId]?.rank ?? a.rank;
    if (rank === null) continue;
    rankedCount++;
    rankSumAll += rank;
    if (a.correct && a.firstAttempt && a.hintsUsed === 0) rankSumCorrect += rank;
    if (a.correct && a.firstAttempt) {
      if (maxCorrectRank === null || rank > maxCorrectRank) maxCorrectRank = rank;
    }
  }
  const scorePondere = rankedCount > 0 ? rankSumCorrect / rankSumAll : null;

  return {
    empty: false,
    niveauAtteint: maxCorrectRank,
    scorePondere: scorePondere !== null ? Math.round(scorePondere * 1000) / 1000 : null,
    bestScore: best,
    averageScore,
    evolutionBySession: evolution,
    accuracyByTheme,
    accuracyByLevel,
    accuracyByDifficulty,
    avgTimeMsPerQuestion,
    avgTimeMsByQuestion,
    errorDistributionByTheme,
    mostFailedFormulas,
    timeByDay,
  };
}

// ---------------------------------------------------------------------------
// Types pour le profil
// ---------------------------------------------------------------------------

export interface MasteryLog {
  formulaId: string;
  level: MasteryLevel;
  theme?: string;
}

export interface MasteryDailyLog {
  day: string; // 'YYYY-MM-DD'
  counts: Record<string, { level: number; theme?: string }>;
}

export interface DailyActivityLog {
  day: string;
  seconds: number;
  formulasTouched: number;
  reps: number;
}

export interface GoalLog {
  weekStart: string; // 'YYYY-MM-DD' (lundi)
  hoursTarget?: number;
  formulasTarget?: number;
  repsTarget?: number;
}

export interface FormulaInfo {
  id: string;
  theme?: string;
  level?: number; // niveau scolaire (stage)
  masteryLevel?: MasteryLevel;
}

export interface ProfileStatsInput {
  mastery: MasteryLog[];
  masteryDaily: MasteryDailyLog[];
  activity: DailyActivityLog[];
  goals: GoalLog[];
  formulas?: Record<string, FormulaInfo>;
  now?: Date;
  localeDate?: (iso: string) => string;
}

export interface ProfileStats {
  empty: boolean;
  masteryByLevel: { level: MasteryLevel; count: number; total: number; pct: number | null }[];
  masteryByThemeLevel: { theme: string | null; level: MasteryLevel; count: number }[];
  masteryEvolution: { day: string; solide: number; maitrise: number; total: number }[];
  streakCurrent: number;
  streakBest: number;
  weekHours: number;
  weekFormulas: number;
  weekReps: number;
  goals: { hoursTarget?: number; formulasTarget?: number; repsTarget?: number; weekStart: string } | null;
  weakThemes: { theme: string | null; responses: number; correct: number; pct: number | null }[];
  distributionByLevel: { level: number; mastered: number; total: number; pct: number | null }[];
}

// ---------------------------------------------------------------------------
// Profil
// ---------------------------------------------------------------------------

export function profileStats(input: ProfileStatsInput): ProfileStats {
  const now = input.now ?? new Date();
  const localeDate = input.localeDate ?? defaultLocaleDate;
  const formulas = input.formulas ?? {};

  const hasMastery = input.mastery.length > 0;
  const hasDaily = input.masteryDaily.length > 0;
  const hasActivity = input.activity.length > 0;
  const empty = !hasMastery && !hasDaily && !hasActivity;

  if (empty) {
    return {
      empty: true,
      masteryByLevel: [],
      masteryByThemeLevel: [],
      masteryEvolution: [],
      streakCurrent: 0,
      streakBest: 0,
      weekHours: 0,
      weekFormulas: 0,
      weekReps: 0,
      goals: null,
      weakThemes: [],
      distributionByLevel: [],
    };
  }

  // --- Maîtrise par niveau (global) ---
  const levelCounts = new Map<MasteryLevel, number>();
  for (const m of input.mastery) {
    levelCounts.set(m.level, (levelCounts.get(m.level) ?? 0) + 1);
  }
  const totalMastery = input.mastery.length;
  const masteryByLevel: { level: MasteryLevel; count: number; total: number; pct: number | null }[] = [];
  for (let lvl = 0; lvl <= 4; lvl++) {
    const count = levelCounts.get(lvl as MasteryLevel) ?? 0;
    masteryByLevel.push({ level: lvl as MasteryLevel, count, total: totalMastery, pct: totalMastery > 0 ? Math.round((count / totalMastery) * 100) : null });
  }

  // --- Maîtrise par thème et niveau ---
  const themeLevelMap = new Map<string, Map<MasteryLevel, number>>();
  for (const m of input.mastery) {
    const theme = formulas[m.formulaId]?.theme ?? m.theme ?? null;
    let byLvl = themeLevelMap.get(theme);
    if (!byLvl) { byLvl = new Map(); themeLevelMap.set(theme, byLvl); }
    byLvl.set(m.level, (byLvl.get(m.level) ?? 0) + 1);
  }
  const masteryByThemeLevel: { theme: string | null; level: MasteryLevel; count: number }[] = [];
  for (const [theme, byLvl] of themeLevelMap.entries()) {
    for (let lvl = 0; lvl <= 4; lvl++) {
      const count = byLvl.get(lvl as MasteryLevel) ?? 0;
      if (count > 0) masteryByThemeLevel.push({ theme, level: lvl as MasteryLevel, count });
    }
  }
  masteryByThemeLevel.sort((a, b) => (a.theme ?? '') < (b.theme ?? '') ? -1 : (a.theme ?? '') > (b.theme ?? '') ? 1 : a.level - b.level);

  // --- Évolution Solide / Maîtrisé depuis mastery_daily ---
  const masteryEvolution: { day: string; solide: number; maitrise: number; total: number }[] = [];
  for (const d of input.masteryDaily) {
    let solide = 0, maitrise = 0, total = 0;
    for (const [, v] of Object.entries(d.counts)) {
      const lvl = v.level;
      total++;
      if (lvl === 3) solide++;
      if (lvl === 4) maitrise++;
    }
    masteryEvolution.push({ day: d.day, solide, maitrise, total });
  }
  masteryEvolution.sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : 0));

  // --- Série de jours (fuseau local) ---
  const activityDays = input.activity.map((a) => a.day);
  const streakCurrent = getStreak(activityDays, now);
  const sortedDays = [...new Set(activityDays)].sort();
  let streakBest = 0;
  let run = 0;
  let prevDay: string | null = null;
  for (const day of sortedDays) {
    if (prevDay === null || shiftDay(prevDay, 1) === day) {
      run++;
    } else {
      streakBest = Math.max(streakBest, run);
      run = 1;
    }
    prevDay = day;
  }
  streakBest = Math.max(streakBest, run);

  // --- Semaine en cours (lundi-dimanche, fuseau local) vs objectifs ---
  const nowDate = new Date(now);
  const weekday = nowDate.getDay(); // 0=dimanche ... 6=samedi
  const mondayOffset = (weekday + 6) % 7;
  const monday = new Date(nowDate);
  monday.setDate(nowDate.getDate() - mondayOffset);
  const weekStart = dayKey(monday);
  const weekEnd = shiftDay(weekStart, 6);

  let weekHours = 0;
  let weekFormulas = 0;
  let weekReps = 0;
  for (const a of input.activity) {
    if (a.day >= weekStart && a.day <= weekEnd) {
      weekHours += a.seconds / 3600;
      weekFormulas += a.formulasTouched;
      weekReps += a.reps;
    }
  }
  weekHours = Math.round(weekHours * 10) / 10;

  const goalsForWeek = input.goals.find((g) => g.weekStart === weekStart);
  const goals = goalsForWeek
    ? { hoursTarget: goalsForWeek.hoursTarget, formulasTarget: goalsForWeek.formulasTarget, repsTarget: goalsForWeek.repsTarget, weekStart }
    : null;

  // --- Points faibles : thèmes ≥ 5 réponses et précision < 60 % ---
  // Nécessite des réponses quiz avec thèmes ; sans réponses injectées, reste vide.
  const weakThemes: { theme: string | null; responses: number; correct: number; pct: number | null }[] = [];

  // --- Répartition par niveau scolaire (maîtrisé = niveau ≥ 3) ---
  const schoolMap = new Map<number, { mastered: number; total: number }>();
  for (const [fid, finfo] of Object.entries(formulas)) {
    const schoolLevel = finfo.level;
    if (schoolLevel === undefined) continue;
    const m = input.mastery.find((x) => x.formulaId === fid);
    const mLevel = m?.level ?? 0;
    const e = schoolMap.get(schoolLevel) ?? { mastered: 0, total: 0 };
    e.total++;
    if (mLevel >= 3) e.mastered++;
    schoolMap.set(schoolLevel, e);
  }
  const distributionByLevel = Array.from(schoolMap.entries()).map(([level, v]) => ({
    level,
    mastered: v.mastered,
    total: v.total,
    pct: v.total > 0 ? Math.round((v.mastered / v.total) * 100) : null,
  })).sort((a, b) => a.level - b.level);

  return {
    empty: false,
    masteryByLevel,
    masteryByThemeLevel,
    masteryEvolution,
    streakCurrent,
    streakBest,
    weekHours,
    weekFormulas,
    weekReps,
    goals,
    weakThemes,
    distributionByLevel,
  };
}