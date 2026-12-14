import { describe, it, expect } from 'vitest';
import {
  STAGES,
  DIFFICULTIES,
  RANK_MAX,
  stageLabel,
  difficultyLabel,
  rank,
  fromRank,
  isValidStage,
  isValidDifficulty,
  isValidRank,
  stageGroup,
} from '@/lib/levels';

describe('niveaux — stades', () => {
  it('définit 16 stades de 1 à 16', () => {
    expect(STAGES).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]);
  });

  it('valide les stades valides et refuse les invalides', () => {
    for (const s of STAGES) expect(isValidStage(s)).toBe(true);
    expect(isValidStage(0)).toBe(false);
    expect(isValidStage(17)).toBe(false);
    expect(isValidStage('3')).toBe(false);
    expect(isValidStage(3.5)).toBe(false);
  });

  it('retourne le groupe de chaque stade', () => {
    expect(stageGroup(1)).toBe('primaire');
    expect(stageGroup(5)).toBe('primaire');
    expect(stageGroup(6)).toBe('college');
    expect(stageGroup(9)).toBe('college');
    expect(stageGroup(10)).toBe('lycee');
    expect(stageGroup(12)).toBe('lycee');
    expect(stageGroup(13)).toBe('superieur');
    expect(stageGroup(16)).toBe('superieur');
  });
});

describe('niveaux — libellés fr', () => {
  const expectedShort = [
    'CP', 'CE1', 'CE2', 'CM1', 'CM2',
    '6e', '5e', '4e', '3e',
    '2nde', '1re', 'Terminale',
    'L1', 'L2', 'L3', 'Master+',
  ];
  const expectedLong = [
    'Cours préparatoire (CP)',
    'Cours élémentaire 1 (CE1)',
    'Cours élémentaire 2 (CE2)',
    'Cours moyen 1 (CM1)',
    'Cours moyen 2 (CM2)',
    'Sixième (6e)',
    'Cinquième (5e)',
    'Quatrième (4e)',
    'Troisième (3e)',
    'Seconde (2nde)',
    'Première (1re)',
    'Terminale',
    'Licence 1 (L1)',
    'Licence 2 (L2)',
    'Licence 3 (L3)',
    'Master et plus',
  ];

  it('libellés courts fr pour les 16 stades', () => {
    for (let i = 0; i < STAGES.length; i++) {
      expect(stageLabel(STAGES[i], 'fr', 'short')).toBe(expectedShort[i]);
    }
  });

  it('libellés longs fr pour les 16 stades', () => {
    for (let i = 0; i < STAGES.length; i++) {
      expect(stageLabel(STAGES[i], 'fr', 'long')).toBe(expectedLong[i]);
    }
  });

  it('refuse un stage invalide', () => {
    expect(() => stageLabel(0 as any, 'fr')).toThrow();
    expect(() => stageLabel(17 as any, 'fr')).toThrow();
  });
});

describe('niveaux — libellés ee (Estonie)', () => {
  const expectedShort = [
    'P1', 'P2', 'P3', 'P4', 'P5',
    'S1', 'S2', 'S3', 'S4',
    'S5', 'S6', 'S7',
    'L1', 'L2', 'L3', 'Master+',
  ];
  it('libellés courts ee pour les 16 stades', () => {
    for (let i = 0; i < STAGES.length; i++) {
      expect(stageLabel(STAGES[i], 'ee', 'short')).toBe(expectedShort[i]);
    }
  });
});

describe('niveaux — difficulté', () => {
  const labels = [
    'Découverte', 'Facile', 'Accessible', 'Attendu', 'Soutenu', 'Difficile', 'Approfondissement',
  ];
  it('libellés de difficulté 1 à 7', () => {
    for (let i = 0; i < DIFFICULTIES.length; i++) {
      expect(difficultyLabel(DIFFICULTIES[i])).toBe(labels[i]);
    }
  });

  it('valide les difficultés et refuse les invalides', () => {
    for (const d of DIFFICULTIES) expect(isValidDifficulty(d)).toBe(true);
    expect(isValidDifficulty(0)).toBe(false);
    expect(isValidDifficulty(8)).toBe(false);
    expect(isValidDifficulty('2')).toBe(false);
  });

  it('refuse une difficulté invalide dans difficultyLabel', () => {
    expect(() => difficultyLabel(0 as any)).toThrow();
    expect(() => difficultyLabel(8 as any)).toThrow();
  });
});

describe('rang global', () => {
  it('rank : (stage − 1) × 7 + difficulty pour les 16 × 7 combinaisons', () => {
    for (const stage of STAGES) {
      for (const difficulty of DIFFICULTIES) {
        const r = rank(stage, difficulty);
        expect(r).toBeGreaterThanOrEqual(1);
        expect(r).toBeLessThanOrEqual(RANK_MAX);
        const back = fromRank(r);
        expect(back.stage).toBe(stage);
        expect(back.difficulty).toBe(difficulty);
      }
    }
  });

  it('fromRank invalide pour 0 et 113', () => {
    expect(() => fromRank(0)).toThrow();
    expect(() => fromRank(113)).toThrow();
    expect(() => fromRank(-5)).toThrow();
    expect(() => fromRank(3.5)).toThrow();
  });

  it('bornes du rang : 1 et 112', () => {
    expect(fromRank(1)).toEqual({ stage: 1, difficulty: 1 });
    expect(fromRank(112)).toEqual({ stage: 16, difficulty: 7 });
    expect(rank(1, 1)).toBe(1);
    expect(rank(16, 7)).toBe(112);
    expect(rank(3, 4)).toBe((3 - 1) * 7 + 4); // 18
  });

  it('rank refuse les valeurs hors bornes', () => {
    expect(() => rank(0, 1)).toThrow();
    expect(() => rank(17, 1)).toThrow();
    expect(() => rank(1, 0)).toThrow();
    expect(() => rank(1, 8)).toThrow();
  });
});
