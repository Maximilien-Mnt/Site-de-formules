import { describe, it, expect } from 'vitest';
import { quizStats, profileStats, type QuizAnswerLog, type QuizStatsInput, type ProfileStatsInput } from './stats';

const DAY = 24 * 60 * 60 * 1000;
function iso(y: number, m: number, d: number, h = 12): string {
  return new Date(Date.UTC(y, m - 1, d, h)).toISOString();
}

function makeAnswer(overrides: {
  id: string; sessionId: string; questionId: string; formulaId?: string; themeId?: string;
  stage?: number; difficulty?: number; rank?: number; correct: boolean; firstAttempt?: boolean;
  hintsUsed?: number; timeMs?: number; answeredAt?: string;
}): QuizAnswerLog {
  return {
    id: overrides.id,
    sessionId: overrides.sessionId,
    questionId: overrides.questionId,
    formulaId: overrides.formulaId ?? overrides.questionId,
    themeId: overrides.themeId,
    stage: overrides.stage,
    difficulty: overrides.difficulty,
    rank: overrides.rank,
    correct: overrides.correct,
    firstAttempt: overrides.firstAttempt ?? true,
    hintsUsed: overrides.hintsUsed ?? 0,
    timeMs: overrides.timeMs,
    answeredAt: overrides.answeredAt ?? iso(2026, 1, 20),
  };
}

// ---------------------------------------------------------------------------
// Jeu de 30 réponses (3 sessions × 10, 3 thèmes, stades 1-4, difficultés 1-7)
// Génération déterministe :
//   i % 3 === 1 → bonne sans indice ; i % 3 === 2 → bonne avec indice ; i % 3 === 0 → mauvaise.
//   theme = thèmes[(i-1) % 3] ; stage = min(4, ceil(i/8)) ; difficulty = ((i-1)%7)+1.
//   formulaId = f+ceil(i/3) → chaque formule a exactement 3 réponses.
// timeMs = 5000 partout. Sessions : A (j10), B (j20), C (j25).
// ---------------------------------------------------------------------------
function buildAnswers(): QuizAnswerLog[] {
  const themes = ['nombres-calcul', 'geometrie', 'algebre'];
  const answers: QuizAnswerLog[] = [];
  let n = 0;
  for (const session of ['session-A', 'session-B', 'session-C']) {
    const day = session === 'session-A' ? 10 : session === 'session-B' ? 20 : 25;
    for (let j = 0; j < 10; j++) {
      n++;
      const i = n;
      const theme = themes[(i - 1) % 3];
      const stage = Math.min(4, Math.ceil(i / 8));
      const difficulty = ((i - 1) % 7) + 1;
      const rank = (stage - 1) * 7 + difficulty;
      const mod = i % 3;
      const correct = mod !== 0;
      const hintsUsed = mod === 2 ? 1 : 0;
      answers.push(makeAnswer({
        id: `a${i}`,
        sessionId: session,
        questionId: `q${i}`,
        formulaId: `f${Math.ceil(i / 3)}`,
        themeId: theme,
        stage,
        difficulty,
        rank,
        correct,
        firstAttempt: true,
        hintsUsed,
        timeMs: 5000,
        answeredAt: iso(2026, 1, day),
      }));
    }
  }
  return answers;
}

const answers = buildAnswers();
const questions: Record<string, { themeId: string; stage: number; difficulty: number; rank: number }> = {};
for (const a of answers) {
  questions[a.questionId] = { themeId: a.themeId!, stage: a.stage!, difficulty: a.difficulty!, rank: a.rank! };
}

const baseInput: QuizStatsInput = { answers, questions, now: new Date(Date.UTC(2026, 1, 20, 12)) };

describe('quizStats — jeu de 30 réponses', () => {
  it('bestScore = meilleure session (session A = 40%)', () => {
    const s = quizStats(baseInput);
    expect(s.empty).toBe(false);
    expect(s.bestScore).toEqual({ value: 40, sessionId: 'session-A' });
  });

  it('averageScore = moyenne des sessions (40+30+30)/3 = 33', () => {
    const s = quizStats(baseInput);
    expect(s.averageScore).toBe(33);
  });

  it('evolutionBySession triée par date', () => {
    const s = quizStats(baseInput);
    expect(s.evolutionBySession.map((e) => e.sessionId)).toEqual(['session-A', 'session-B', 'session-C']);
    expect(s.evolutionBySession.map((e) => e.score)).toEqual([40, 30, 30]);
  });

  it('accuracyByTheme (nombres-calcul 100%, autres 0%)', () => {
    const s = quizStats(baseInput);
    const byTheme = Object.fromEntries(s.accuracyByTheme.map((t) => [t.theme!, t.pct]));
    expect(byTheme['nombres-calcul']).toBe(100); // 10 réponses, 10 bonnes sans indice
    expect(byTheme['geometrie']).toBe(0);        // 10 réponses, 0 bonne sans indice
    expect(byTheme['algebre']).toBe(0);          // 10 réponses, 0 bonne sans indice
  });

  it('accuracyByLevel (stade scolaire)', () => {
    const s = quizStats(baseInput);
    const byLevel = Object.fromEntries(s.accuracyByLevel.map((l) => [l.level, l.pct]));
    expect(byLevel[1]).toBe(38); // 8 réponses, 3 bonnes sans indice → 37,5 → 38
    expect(byLevel[2]).toBe(38); // 8 réponses, 3 bonnes sans indice → 37,5 → 38
    expect(byLevel[3]).toBe(25); // 8 réponses, 2 bonnes sans indice
    expect(byLevel[4]).toBe(33); // 6 réponses, 2 bonnes sans indice
  });

  it('accuracyByDifficulty', () => {
    const s = quizStats(baseInput);
    const byDiff = Object.fromEntries(s.accuracyByDifficulty.map((d) => [d.difficulty, d.pct]));
    expect(byDiff[1]).toBe(40); // 5 réponses, 2 bonnes sans indice
    expect(byDiff[2]).toBe(20); // 5 réponses, 1 bonne sans indice
    expect(byDiff[3]).toBe(25); // 4 réponses, 1 bonne sans indice
    expect(byDiff[4]).toBe(50); // 4 réponses, 2 bonnes sans indice
    expect(byDiff[5]).toBe(25); // 4 réponses, 1 bonne sans indice
    expect(byDiff[6]).toBe(25); // 4 réponses, 1 bonne sans indice
    expect(byDiff[7]).toBe(50); // 4 réponses, 2 bonnes sans indice
  });

  it('scorePondere = somme rangs bonnes sans indice / somme rangs toutes ≈ 0.32', () => {
    const s = quizStats(baseInput);
    expect(s.scorePondere).toBeCloseTo(0.32, 2);
    expect(s.bestScore!.value).toBe(40);
  });


  it('niveauAtteint = rang max bonne première tentative = 28', () => {
    const s = quizStats(baseInput);
    expect(s.niveauAtteint).toBe(28);
  });

  it('avgTimeMsPerQuestion = 5000', () => {
    const s = quizStats(baseInput);
    expect(s.avgTimeMsPerQuestion).toBe(5000);
    expect(s.avgTimeMsByQuestion.length).toBe(30);
    expect(s.avgTimeMsByQuestion[0].avgMs).toBe(5000);
  });

  it('mostFailedFormulas (10 formules × 3 réponses, toutes 67%)', () => {
    const s = quizStats(baseInput);
    const ids = s.mostFailedFormulas.map((f) => f.formulaId);
    expect(ids).toEqual(['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7', 'f8', 'f9', 'f10']);
    expect(s.mostFailedFormulas.every((f) => f.errorRate === 67)).toBe(true);
    expect(s.mostFailedFormulas.every((f) => f.responses === 3)).toBe(true);
  });

  it('errorDistributionByTheme triée par taux d erreur desc', () => {
    const s = quizStats(baseInput);
    const sortByPctDesc = (arr: { theme: string | null; errors: number; total: number; pct: number | null }[]) =>
      [...arr].sort((a, b) => (b.pct ?? 0) - (a.pct ?? 0));
    const received = sortByPctDesc(s.errorDistributionByTheme);
    expect(received.map((e) => e.theme)).toEqual(['geometrie', 'algebre', 'nombres-calcul']);
    expect(received.find((e) => e.theme === 'geometrie')!.pct).toBe(100);
    expect(received.find((e) => e.theme === 'algebre')!.pct).toBe(100);
    expect(received.find((e) => e.theme === 'nombres-calcul')!.pct).toBe(0);
  });

  it('timeByDay (3 jours × 50 s)', () => {
    const s = quizStats(baseInput);
    expect(s.timeByDay.map((t) => t.date)).toEqual(['2026-01-10', '2026-01-20', '2026-01-25']);
    expect(s.timeByDay.every((t) => t.seconds === 50)).toBe(true);
  });

  it('état vide → null + empty: true', () => {
    const s = quizStats({ answers: [], questions, now: new Date() });
    expect(s.empty).toBe(true);
    expect(s.bestScore).toBeNull();
    expect(s.averageScore).toBeNull();
    expect(s.evolutionBySession).toEqual([]);
    expect(s.accuracyByTheme).toEqual([]);
    expect(s.timeByDay).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// Tests de périodes (7d / 30d / all) — on filtre les réponses côté appelant
// ---------------------------------------------------------------------------

function filterByPeriod(answers: QuizAnswerLog[], period: '7d' | '30d' | 'all', now: Date): QuizAnswerLog[] {
  const day = (iso: string) => iso.slice(0, 10);
  const nowDay = day(now.toISOString());
  const start = new Date(now);
  start.setDate(start.getDate() - (period === '7d' ? 6 : 29));
  const startDay = day(start.toISOString());
  if (period === 'all') return answers;
  return answers.filter((a) => { const d = day(a.answeredAt); return d >= startDay && d <= nowDay; });
}

describe('quizStats — périodes', () => {
  it('7d ne garde que la session C (j25) quand now=j25', () => {
    const now = new Date(Date.UTC(2026, 0, 25, 12)); // 25/01/2026
    const input: QuizStatsInput = { answers: filterByPeriod(answers, '7d', now), questions, now };
    const s = quizStats(input);
    expect(s.evolutionBySession.map((e) => e.sessionId)).toEqual(['session-B', 'session-C']);
    expect(s.evolutionBySession.map((e) => e.score)).toEqual([30, 30]);
    expect(s.bestScore!.value).toBe(30);
  });

  it('30d garde les 3 sessions (j10, j20, j25 sont dans les 30 jours)', () => {
    const now = new Date(Date.UTC(2026, 0, 25, 12)); // 25/01/2026
    const input: QuizStatsInput = { answers: filterByPeriod(answers, '30d', now), questions, now };
    const s = quizStats(input);
    expect(s.evolutionBySession.length).toBe(3);
  });

  });

function parisLocaleDate(iso: string): string {
  return new Date(iso).toLocaleString('sv-SE', {
    timeZone: 'Europe/Paris',
    year: 'numeric', month: '2-digit', day: '2-digit',
  }).replace(/\//g, '-');
}

// ---------------------------------------------------------------------------
// Tests de profil
// ---------------------------------------------------------------------------

describe('profileStats', () => {
  const mastery = [
    { formulaId: 'f1', level: 3, theme: 'geometrie' },
    { formulaId: 'f2', level: 4, theme: 'geometrie' },
    { formulaId: 'f3', level: 1, theme: 'algebre' },
    { formulaId: 'f4', level: 2, theme: 'algebre' },
    { formulaId: 'f5', level: 0, theme: 'nombres-calcul' },
  ];
  const masteryDaily = [
    { day: '2026-03-01', counts: { f1: { level: 3 }, f2: { level: 4 } } },
    { day: '2026-03-02', counts: { f1: { level: 4 } } },
  ];
  const activity = [
    { day: '2026-03-01', seconds: 3600, formulasTouched: 2, reps: 5 },
    { day: '2026-03-02', seconds: 1800, formulasTouched: 1, reps: 2 },
    { day: '2026-03-03', seconds: 900, formulasTouched: 1, reps: 1 },
  ];
  const goals = [{ weekStart: '2026-03-02', hoursTarget: 2, formulasTarget: 10, repsTarget: 20 }];
  const formulas = {
    f1: { id: 'f1', theme: 'geometrie', level: 6, masteryLevel: 3 },
    f2: { id: 'f2', theme: 'geometrie', level: 6, masteryLevel: 4 },
    f3: { id: 'f3', theme: 'algebre', level: 5, masteryLevel: 1 },
    f4: { id: 'f4', theme: 'algebre', level: 5, masteryLevel: 2 },
    f5: { id: 'f5', theme: 'nombres-calcul', level: 4, masteryLevel: 0 },
  };

  it('maîtrise par niveau global et par thème', () => {
    const s = profileStats({ mastery, masteryDaily, activity, goals, formulas, now: new Date(Date.UTC(2026, 2, 3, 12)) });
    expect(s.empty).toBe(false);
    const byLevel = Object.fromEntries(s.masteryByLevel.map((l) => [l.level, l.count]));
    expect(byLevel[0]).toBe(1);
    expect(byLevel[1]).toBe(1);
    expect(byLevel[2]).toBe(1);
    expect(byLevel[3]).toBe(1);
    expect(byLevel[4]).toBe(1);
    const geo = s.masteryByThemeLevel.filter((t) => t.theme === 'geometrie');
    expect(geo.map((t) => [t.level, t.count])).toEqual([[3, 1], [4, 1]]);
  });

  it('évolution Solide / Maîtrisé depuis mastery_daily', () => {
    const s = profileStats({ mastery, masteryDaily, activity, goals, formulas, now: new Date(Date.UTC(2026, 2, 3, 12)) });
    expect(s.masteryEvolution).toEqual([
      { day: '2026-03-01', solide: 1, maitrise: 1, total: 2 },
      { day: '2026-03-02', solide: 0, maitrise: 1, total: 1 },
    ]);
  });

  it('série avec un trou : current=3, best=3', () => {
    const activityAvecTrou = [
      { day: '2026-03-01', seconds: 100, formulasTouched: 1, reps: 1 },
      { day: '2026-03-02', seconds: 100, formulasTouched: 1, reps: 1 },
      { day: '2026-03-03', seconds: 100, formulasTouched: 1, reps: 1 },
      { day: '2026-03-05', seconds: 100, formulasTouched: 1, reps: 1 }, // trou le 04
      { day: '2026-03-06', seconds: 100, formulasTouched: 1, reps: 1 },
      { day: '2026-03-07', seconds: 100, formulasTouched: 1, reps: 1 },
    ];
    const now = new Date(Date.UTC(2026, 2, 7, 12)); // 07/03/2026
    const s = profileStats({ mastery, masteryDaily: [], activity: activityAvecTrou, goals: [], formulas: {}, now });
    expect(s.streakCurrent).toBe(3); // 07,06,5 puis trou le 04
    expect(s.streakBest).toBe(3);    // 01-03 ou 05-07
  });

  it('changement d heure Europe/Paris (DST 29/03/2026) regroupe sur le jour local 29/03', () => {
    const input: QuizStatsInput = {
      answers: [
        makeAnswer({ id: 'd1', sessionId: 's', questionId: 'qd1', correct: true, firstAttempt: true, hintsUsed: 0, timeMs: 1000, answeredAt: '2026-03-29T01:00:00Z' }), // 02:00 Paris (avant)
        makeAnswer({ id: 'd2', sessionId: 's', questionId: 'qd2', correct: true, firstAttempt: true, hintsUsed: 0, timeMs: 1000, answeredAt: '2026-03-29T03:00:00Z' }), // 05:00 Paris (après)
      ],
      questions: {},
      now: new Date(Date.UTC(2026, 3, 30, 12)),
      localeDate: parisLocaleDate,
    };
    const s = quizStats(input);
    expect(s.empty).toBe(false);
    expect(s.timeByDay.map((t) => t.date)).toEqual(['2026-03-29']);
    expect(s.timeByDay[0].seconds).toBe(2);
  });

  it('semaine à cheval sur deux mois (26/10 → 01/11/2026)', () => {
    const now = new Date(Date.UTC(2026, 10, 1, 12)); // 01/11/2026 (dimanche), lundi = 26/10
    const actSemaine = [
      { day: '2026-10-29', seconds: 7200, formulasTouched: 3, reps: 4 },
      { day: '2026-10-30', seconds: 3600, formulasTouched: 2, reps: 2 },
      { day: '2026-10-31', seconds: 1800, formulasTouched: 1, reps: 1 },
      { day: '2026-11-01', seconds: 900, formulasTouched: 1, reps: 1 },
    ];
    const s = profileStats({ mastery, masteryDaily: [], activity: actSemaine, goals: [], formulas: {}, now });
    // (7200+3600+1800+900)/3600 = 3,75 h → arrondi à 3,8
    expect(s.weekHours).toBe(3.8);
    expect(s.weekFormulas).toBe(7);
    expect(s.weekReps).toBe(8);
    expect(s.goals).toBeNull(); // aucun objectif pour la semaine du 26/10
  });

  it('état vide → empty: true et valeurs nulles', () => {
    const s = profileStats({ mastery: [], masteryDaily: [], activity: [], goals: [], formulas: {} });
    expect(s.empty).toBe(true);
    expect(s.masteryByLevel).toEqual([]);
    expect(s.masteryEvolution).toEqual([]);
    expect(s.streakCurrent).toBe(0);
    expect(s.streakBest).toBe(0);
    expect(s.goals).toBeNull();
    expect(s.distributionByLevel).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// Équivalence SQL ↔ TypeScript sur un jeu d'exemple
// Reimplémente en TS pur les deux vues SQL et compare avec quizStats.
// ---------------------------------------------------------------------------

describe('équivalence SQL ↔ TS (vues v_quiz_accuracy_by_theme / v_quiz_activity_by_day)', () => {
  // Implémentation TS de la vue SQL v_quiz_accuracy_by_theme
  function sqlAccuracyByTheme(answers: QuizAnswerLog[]) {
    const map = new Map<string, { correct: number; total: number }>();
    for (const a of answers) {
      const theme = a.themeId ?? 'null';
      const e = map.get(theme) ?? { correct: 0, total: 0 };
      e.total++;
      if (a.correct && a.firstAttempt && a.hintsUsed === 0) e.correct++;
      map.set(theme, e);
    }
    return Array.from(map.entries()).map(([theme, v]) => ({
      theme: theme === 'null' ? null : theme,
      correct: v.correct,
      total: v.total,
      pct: v.total > 0 ? Math.round(100 * v.correct / v.total) : null,
    }));
  }

  // Implémentation TS de la vue SQL v_quiz_activity_by_day
  function sqlActivityByDay(answers: QuizAnswerLog[]) {
    const map = new Map<string, { answers: number; seconds: number }>();
    for (const a of answers) {
      const day = a.answeredAt.slice(0, 10);
      const e = map.get(day) ?? { answers: 0, seconds: 0 };
      e.answers++;
      e.seconds += (a.timeMs ?? 0) / 1000;
      map.set(day, e);
    }
    return Array.from(map.entries()).map(([day, v]) => ({ day, answers: v.answers, seconds: Math.round(v.seconds) }));
  }

  it('v_quiz_accuracy_by_theme == quizStats.accuracyByTheme', () => {
    const s = quizStats(baseInput);
    const sortByTheme = (arr: { theme: string | null; correct: number; total: number; pct: number | null }[]) =>
      [...arr].sort((a, b) => (a.theme ?? '') < (b.theme ?? '') ? -1 : (a.theme ?? '') > (b.theme ?? '') ? 1 : 0);
    const sql = sortByTheme(sqlAccuracyByTheme(answers));
    const ts = sortByTheme(s.accuracyByTheme.map((t) => ({ theme: t.theme, correct: t.correct, total: t.total, pct: t.pct })));
    expect(ts).toEqual(sql);
  });

  it('v_quiz_activity_by_day == quizStats.timeByDay', () => {
    const s = quizStats(baseInput);
    const sortByDay = (arr: { day: string; seconds: number }[]) => [...arr].sort((a, b) => (a.day < b.day ? -1 : 1));
    const sql = sortByDay(sqlActivityByDay(answers).map(({ day, seconds }) => ({ day, seconds })));
    const ts = sortByDay(s.timeByDay.map((t) => ({ day: t.date, seconds: t.seconds })));
    expect(ts).toEqual(sql);
  });
});