import { describe, it, expect } from 'vitest'
import {
  normalizeText,
  createSearchIndex,
  searchFormulas,
  createExerciseSearchIndex,
  searchExercises,
} from './search'
import type { SearchFormula } from './filters'
import type { SearchExercise } from './exercise-filters'

const makeFormula = (overrides: Partial<SearchFormula> = {}): SearchFormula => ({
  id: 'f',
  title: 'Titre',
  summary: 'Résumé',
  keywords: [],
  aliases: [],
  subject: 'math',
  domain: 'algebra',
  level: 3,
  difficulty: 2,
  topics: [],
  latex: '',
  graph: false,
  hasProof: false,
  hasHistory: false,
  hasExercises: false,
  url: '/fr/formules/f/',
  ...overrides,
})

const makeExercise = (overrides: Partial<SearchExercise> = {}): SearchExercise => ({
  id: 'e',
  title: 'Titre exercice',
  statement: 'Énoncé avec accents',
  subject: 'math',
  domain: 'algebra',
  level: 3,
  difficulty: 2,
  kind: 'numeric',
  estimatedMinutes: 5,
  url: '/fr/exercices/e/',
  ...overrides,
})

describe('normalizeText', () => {
  it('met en minuscule et supprime les accents', () => {
    expect(normalizeText('Événement')).toBe('evenement')
    expect(normalizeText('Ça va')).toBe('ca va')
    expect(normalizeText('Naïve')).toBe('naive')
  })

  it('remplace la ponctuation par des espaces et compresse les blancs', () => {
    expect(normalizeText('Bonjour,  monde!')).toBe('bonjour monde')
    expect(normalizeText('a   b')).toBe('a b')
  })

  it('retourne une chaîne vide pour une entrée vide', () => {
    expect(normalizeText('')).toBe('')
    expect(normalizeText('   ')).toBe('')
  })
})

describe('createSearchIndex / searchFormulas', () => {
  it('recherche par titre (casse et accents insensibles)', () => {
    const formulas = [
      makeFormula({ id: 'a', title: 'Théorème de Pythagore', aliases: [] }),
      makeFormula({ id: 'b', title: 'Cosinus', aliases: [] }),
    ]
    const index = createSearchIndex(formulas)
    expect(searchFormulas(index, 'pythagore').map((f) => f.id)).toEqual(['a'])
    expect(searchFormulas(index, 'PYTHAGORE').map((f) => f.id)).toEqual(['a'])
    expect(searchFormulas(index, 'cosinus').map((f) => f.id)).toEqual(['b'])
  })

  it('recherche par alias (synonymes)', () => {
    const formulas = [
      makeFormula({ id: 'a', title: 'Produit scalaire', aliases: ['produit intérieur', 'dot product'] }),
    ]
    const index = createSearchIndex(formulas)
    expect(searchFormulas(index, 'produit intérieur').map((f) => f.id)).toEqual(['a'])
    expect(searchFormulas(index, 'dot product').map((f) => f.id)).toEqual(['a'])
  })

  it('recherche par préfixe', () => {
    const formulas = [makeFormula({ id: 'a', title: 'Trigonométrie', aliases: [] })]
    const index = createSearchIndex(formulas)
    expect(searchFormulas(index, 'trigo').map((f) => f.id)).toEqual(['a'])
  })

  it('retourne un tableau vide pour une requête vide', () => {
    const formulas = [makeFormula()]
    const index = createSearchIndex(formulas)
    expect(searchFormulas(index, '')).toEqual([])
  })

  it('ne retourne rien si aucune correspondance', () => {
    const formulas = [makeFormula({ id: 'a', title: 'Aire', aliases: [] })]
    const index = createSearchIndex(formulas)
    expect(searchFormulas(index, 'zzz')).toEqual([])
  })

  it('recherche par synonyme français (discriminant ↔ delta)', () => {
    const formulas = [makeFormula({ id: 'a', title: 'Discriminant', aliases: [] })]
    const index = createSearchIndex(formulas)
    expect(searchFormulas(index, 'delta').map((f) => f.id)).toEqual(['a'])
    expect(searchFormulas(index, 'discriminant').map((f) => f.id)).toEqual(['a'])
  })

  it('recherche par nom de symbole', () => {
    const formulas = [makeFormula({ id: 'a', title: 'Aire disque', symbolNames: ['\\pi', 'r'] })]
    const index = createSearchIndex(formulas)
    expect(searchFormulas(index, 'pi').map((f) => f.id)).toEqual(['a'])
    expect(searchFormulas(index, 'r').map((f) => f.id)).toEqual(['a'])
  })
})

describe('createExerciseSearchIndex / searchExercises', () => {
  it('recherche par titre et énoncé', () => {
    const exercises = [
      makeExercise({ id: 'a', title: 'Calcul d\'aire', statement: 'Rectangle de 5 cm' }),
      makeExercise({ id: 'b', title: 'Pythagore', statement: 'Hypoténuse' }),
    ]
    const index = createExerciseSearchIndex(exercises)
    expect(searchExercises(index, 'aire').map((e) => e.id)).toEqual(['a'])
    expect(searchExercises(index, 'hypotenuse').map((e) => e.id)).toEqual(['b'])
    expect(searchExercises(index, 'rectangle').map((e) => e.id)).toEqual(['a'])
  })

  it('retourne un tableau vide pour une requête vide', () => {
    const exercises = [makeExercise()]
    const index = createExerciseSearchIndex(exercises)
    expect(searchExercises(index, '')).toEqual([])
  })
})
// ---------------------------------------------------------------------------
// Recherche de symboles (F2)
// ---------------------------------------------------------------------------

import { createSymbolSearchIndex, searchSymbols } from './search'
import type { SearchSymbol } from './search'

const makeSymbol = (overrides: Partial<SearchSymbol> = {}): SearchSymbol => ({
  id: 's',
  slug: 'somme',
  name: 'Somme',
  aliases: ['sigma', 'sommation'],
  glyph: '∑',
  reading: 'la somme des termes',
  family: 'operateurs',
  latex: '\\sum',
  url: '/fr/symboles/somme/',
  ...overrides,
})

describe('createSymbolSearchIndex / searchSymbols', () => {
  const symbols = [makeSymbol()]
  const index = createSymbolSearchIndex(symbols)

  it('cherche par nom', () => {
    expect(searchSymbols(index, 'somme').map((r) => r.id)).toEqual(['s'])
  })

  it('cherche par alias', () => {
    expect(searchSymbols(index, 'sigma').map((r) => r.id)).toEqual(['s'])
  })

  it('cherche par glyphe', () => {
    expect(searchSymbols(index, '∑').map((r) => r.id)).toEqual(['s'])
  })

  it('cherche par commande LaTeX (sum et \\sum)', () => {
    expect(searchSymbols(index, 'sum').map((r) => r.id)).toEqual(['s'])
    expect(searchSymbols(index, '\\sum').map((r) => r.id)).toEqual(['s'])
  })

  it('requête vide ou sans correspondance renvoie []', () => {
    expect(searchSymbols(index, '')).toEqual([])
    expect(searchSymbols(index, 'zzz').map((r) => r.id)).toEqual([])
  })
})
