/// Mastery engine - tests unitaires pour la ma�trise de formules

/// Mastery engine — tests unitaires pour la maîtrise de formules
// Test : setManualLevel
describe('setManualLevel', () => {
  it('définit le niveau et la boîte correspondants', () => {
    const state = initialState();
    const result = setManualLevel(state, 3, new Date());
    expect(result.level).toBe(3);
    expect(result.box).toBe(3);
    expect(result.manual).toBe(true);
  });

  it('niveau 0 met dueAt à l epoch', () => {
    const state = { ...initialState(), box: 0 };
    const result = setManualLevel(state, 0, new Date());
    expect(result.dueAt.getTime()).toBe(0);
  });

  it('niveau 4 définit la boîte 5', () => {
    const result = setManualLevel(initialState(), 4, new Date());
    expect(result.box).toBe(5);
  });
});

// Test : isOverdue
describe('isOverdue', () => {
  it('retourne vrai quand dueAt est dépassé', () => {
    const state: MasteryState = { ...initialState(), dueAt: new Date(0) };
    expect(isOverdue(state, new Date())).toBe(true);
  });

  it('retourne faux quand dueAt est dans le futur', () => {
    const state: MasteryState = { ...initialState(), dueAt: new Date(Date.now() + 86400000) };
    expect(isOverdue(state, new Date())).toBe(false);
  });
});

// Test : dueFormulas
describe('dueFormulas', () => {
  it('trie par retard décroissant', () => {
    const states: Record<string, MasteryState> = {
      formulaA: { ...initialState(), dueAt: new Date(0) }, // en retard
      formulaB: { ...initialState(), dueAt: new Date(Date.now() + 86400000) }, // dans le futur
    };
    const result = dueFormulas(states, new Date());
    expect(result[0]).toBe('formulaA'); // en retard en premier
    expect(result[1]).toBe('formulaB'); // ensuite
  });
});

// Test : formulaEvidence
describe('formulaEvidence', () => {
  it('calcule evidence pour une formule', () => {
    const attempts = [
      { formulaId: 'test', at: new Date(Date.now() - 1000), correct: true, firstAttempt: true },
      { formulaId: 'test', at: new Date(Date.now() - 2000), correct: false, firstAttempt: false },
    ];
    const evidence = formulaEvidence('test', attempts);
    expect(evidence.attempts).toBe(2);
    expect(evidence.firstTryCorrect).toBe(true);
    expect(evidence.accuracy60d).toBe(50);
  });
});

// Test : masterySuggestion
describe('masterySuggestion', () => {
  it("suggère passer à Solide quand conditions remplies et niveau < 3", () => {
    const state: MasteryState = { ...initialState(), level: 1 };
    const evidence: FormulaEvidence = { attempts: 5, firstTryCorrect: true, distinctExercises: 3, accuracy60d: 85 };
    const result = masterySuggestion(state, evidence);
    expect(result).toBe('passer à Solide');
  });

  it("suggère passer à Maîtrisé quand niveau >= 3", () => {
    const state: MasteryState = { ...initialState(), level: 3 };
    const evidence: FormulaEvidence = { attempts: 5, firstTryCorrect: true, distinctExercises: 3, accuracy60d: 85 };
    const result = masterySuggestion(state, evidence);
    expect(result).toBe('passer à Maîtrisé');
  });

  it('retourne null quand conditions non remplies', () => {
    const state: MasteryState = { ...initialState(), level: 1 };
    const evidence: FormulaEvidence = { attempts: 2, firstTryCorrect: true, distinctExercises: 2, accuracy60d: 70 };
    const result = masterySuggestion(state, evidence);
    expect(result).toBeNull();
  });
});
/// Tests pures (testables en node), aucune dépendance DOM.

import { describe, expect, it } from 'vitest';
import { MasteryState, MasteryEvent, formulaEvidence, masterySuggestion, applyEvent, setManualLevel, isOverdue, dueFormulas, levelOf, levelToBox, initialState } from './mastery';

// État par défaut
const defaultState: MasteryState = initialState();

// Événement d'aide
const baseEvent: MasteryEvent = {
  formulaId: 'test-formula',
  at: new Date(),
};

// Test : levelOf
describe('levelOf', () => {
  it('retourne 0 pour la boîte 0', () => {
    expect(levelOf(0)).toBe(0);
  });
  it('retourne 1 pour la boîte 1', () => {
    expect(levelOf(1)).toBe(1);
  });
  it('retourne 2 pour la boîte 2', () => {
    expect(levelOf(2)).toBe(2);
  });
  it('retourne 3 pour les boîtes 3 et 4', () => {
    expect(levelOf(3)).toBe(3);
    expect(levelOf(4)).toBe(3);
  });
  it('retourne 4 pour la boîte 5', () => {
    expect(levelOf(5)).toBe(4);
  });
  it('lance une erreur pour une boîte invalide', () => {
    expect(() => levelOf(-1)).toThrow();
    expect(() => levelOf(6)).toThrow();
  });
});

// Test : levelToBox
describe('levelToBox', () => {
  it('niveau 0 -> boîte 0', () => {
    expect(levelToBox(0)).toBe(0);
  });
  it('niveau 1 -> boîte 1', () => {
    expect(levelToBox(1)).toBe(1);
  });
  it('niveau 2 -> boîte 2', () => {
    expect(levelToBox(2)).toBe(2);
  });
  it('niveau 3 -> boîte 3', () => {
    expect(levelToBox(3)).toBe(3);
  });
  it('niveau 4 -> boîte 5', () => {
    expect(levelToBox(4)).toBe(5);
  });
});

// Test : initialState
describe('initialState', () => {
  it('retourne l état par défaut Aucun', () => {
    const state = initialState();
    expect(state.level).toBe(0);
    expect(state.box).toBe(0);
    expect(state.correctStreak).toBe(0);
    expect(state.manual).toBe(false);
  });
});

// Test : applyEvent de base
describe('applyEvent', () => {
  it('ne change rien si firstAttempt est faux', () => {
    const state = { ...defaultState, level: 3, box: 3, correctStreak: 5 };
    const event: MasteryEvent = { ...baseEvent, firstAttempt: false, correct: true };
    expect(applyEvent(state, event)).toEqual(state);
  });

  it('augmente la boîte sans indice', () => {
    const state = initialState();
    const event: MasteryEvent = {
      ...baseEvent,
      firstAttempt: true,
      correct: true,
      hintsUsed: 0,
      source: 'quiz',
    };
    const result = applyEvent(state, event);
    expect(result.box).toBe(1);
    expect(result.level).toBe(1);
    expect(result.correctStreak).toBe(1);
  });

  it('décrémente la boîte pour une mauvaise réponse', () => {
    const state = { ...initialState(), box: 3 };
    const event: MasteryEvent = {
      ...baseEvent,
      firstAttempt: true,
      correct: false,
      source: 'quiz',
    };
    const result = applyEvent(state, event);
    expect(result.box).toBe(1);
    expect(result.correctStreak).toBe(0);
  });
});