// Niveaux scolaires et difficulté — Formulo
// 16 stades, 7 difficultés relatives au niveau, rang global = (stage − 1) × 7 + difficulty.
// Ce module est pur (sans DOM) et testable avec Vitest.

export type Curriculum = 'fr' | 'ee';
export type Format = 'short' | 'long';

interface StageLabels {
  short: Record<Curriculum, string>;
  long: Record<Curriculum, string>;
}

const STAGE_LABELS: Record<number, StageLabels> = {
  1: {
    short: { fr: 'CP', ee: 'P1' },
    long: { fr: 'Cours préparatoire (CP)', ee: 'Première année primaire (P1)' },
  },
  2: {
    short: { fr: 'CE1', ee: 'P2' },
    long: { fr: 'Cours élémentaire 1 (CE1)', ee: 'Deuxième année primaire (P2)' },
  },
  3: {
    short: { fr: 'CE2', ee: 'P3' },
    long: { fr: 'Cours élémentaire 2 (CE2)', ee: 'Troisième année primaire (P3)' },
  },
  4: {
    short: { fr: 'CM1', ee: 'P4' },
    long: { fr: 'Cours moyen 1 (CM1)', ee: 'Quatrième année primaire (P4)' },
  },
  5: {
    short: { fr: 'CM2', ee: 'P5' },
    long: { fr: 'Cours moyen 2 (CM2)', ee: 'Cinquième année primaire (P5)' },
  },
  6: {
    short: { fr: '6e', ee: 'S1' },
    long: { fr: 'Sixième (6e)', ee: 'Sixième secondaire (S1)' },
  },
  7: {
    short: { fr: '5e', ee: 'S2' },
    long: { fr: 'Cinquième (5e)', ee: 'Cinquième secondaire (S2)' },
  },
  8: {
    short: { fr: '4e', ee: 'S3' },
    long: { fr: 'Quatrième (4e)', ee: 'Quatrième secondaire (S3)' },
  },
  9: {
    short: { fr: '3e', ee: 'S4' },
    long: { fr: 'Troisième (3e)', ee: 'Troisième secondaire (S4)' },
  },
  10: {
    short: { fr: '2nde', ee: 'S5' },
    long: { fr: 'Seconde (2nde)', ee: 'Cinquième secondaire (S5)' },
  },
  11: {
    short: { fr: '1re', ee: 'S6' },
    long: { fr: 'Première (1re)', ee: 'Sixième secondaire (S6)' },
  },
  12: {
    short: { fr: 'Terminale', ee: 'S7' },
    long: { fr: 'Terminale', ee: 'Septième secondaire (S7)' },
  },
  13: {
    short: { fr: 'L1', ee: 'L1' },
    long: { fr: 'Licence 1 (L1)', ee: 'Licence 1 (L1)' },
  },
  14: {
    short: { fr: 'L2', ee: 'L2' },
    long: { fr: 'Licence 2 (L2)', ee: 'Licence 2 (L2)' },
  },
  15: {
    short: { fr: 'L3', ee: 'L3' },
    long: { fr: 'Licence 3 (L3)', ee: 'Licence 3 (L3)' },
  },
  16: {
    short: { fr: 'Master+', ee: 'Master+' },
    long: { fr: 'Master et plus', ee: 'Master et plus' },
  },
} as const;

export const STAGES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16] as const;
export type Stage = (typeof STAGES)[number];

export const DIFFICULTIES = [1, 2, 3, 4, 5, 6, 7] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export const RANK_MIN = 1;
export const RANK_MAX = 16 * 7; // 112

const DIFFICULTY_LABELS: Record<number, string> = {
  1: 'Découverte',
  2: 'Facile',
  3: 'Accessible',
  4: 'Attendu',
  5: 'Soutenu',
  6: 'Difficile',
  7: 'Approfondissement',
};

const STAGE_GROUPS: Record<string, { from: number; to: number }> = {
  primaire: { from: 1, to: 5 },
  college: { from: 6, to: 9 },
  lycee: { from: 10, to: 12 },
  superieur: { from: 13, to: 16 },
};

export function isValidStage(stage: unknown): stage is Stage {
  return typeof stage === 'number' && Number.isInteger(stage) && stage >= 1 && stage <= 16;
}

export function isValidDifficulty(difficulty: unknown): difficulty is Difficulty {
  return typeof difficulty === 'number' && Number.isInteger(difficulty) && difficulty >= 1 && difficulty <= 7;
}

export function isValidRank(rankValue: unknown): rankValue is number {
  return typeof rankValue === 'number' && Number.isInteger(rankValue) && rankValue >= RANK_MIN && rankValue <= RANK_MAX;
}

export function stageLabel(stage: Stage, curriculum: Curriculum = 'fr', format: Format = 'short'): string {
  if (!isValidStage(stage)) {
    throw new Error(`stageLabel: stage invalide « ${String(stage)} » (attendu 1–16)`);
  }
  const labels = STAGE_LABELS[stage];
  return format === 'long' ? labels.long[curriculum] : labels.short[curriculum];
}

export function difficultyLabel(difficulty: Difficulty): string {
  if (!isValidDifficulty(difficulty)) {
    throw new Error(`difficultyLabel: difficulté invalide « ${String(difficulty) } » (attendu 1–7)`);
  }
  return DIFFICULTY_LABELS[difficulty];
}

export function rank(stage: Stage, difficulty: Difficulty): number {
  if (!isValidStage(stage)) {
    throw new Error(`rank: stage invalide « ${String(stage)} » (attendu 1–16)`);
  }
  if (!isValidDifficulty(difficulty)) {
    throw new Error(`rank: difficulté invalide « ${String(difficulty)} » (attendu 1–7)`);
  }
  return (stage - 1) * 7 + difficulty;
}

export function fromRank(rankValue: number): { stage: Stage; difficulty: Difficulty } {
  if (!isValidRank(rankValue)) {
    throw new Error(`fromRank: rank invalide « ${String(rankValue)} » (attendu 1–112)`);
  }
  const stage = Math.ceil(rankValue / 7) as Stage;
  const difficulty = ((rankValue - 1) % 7) + 1 as Difficulty;
  return { stage, difficulty };
}

export function stageGroup(stage: Stage): 'primaire' | 'college' | 'lycee' | 'superieur' {
  if (!isValidStage(stage)) {
    throw new Error(`stageGroup: stage invalide « ${String(stage)} » (attendu 1–16)`);
  }
  for (const [key, { from, to }] of Object.entries(STAGE_GROUPS)) {
    if (stage >= from && stage <= to) {
      return key as 'primaire' | 'college' | 'lycee' | 'superieur';
    }
  }
  throw new Error(`stageGroup: impossible de déterminer le groupe du stage ${stage}`);
}
