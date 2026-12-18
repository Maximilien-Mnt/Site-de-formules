import { describe, it, expect } from 'vitest'
import {
  buildFormulaPool,
  generateFormulaQuestions,
  exerciseToQuestion,
  type FormulaPoolEntry,
} from '@/lib/question-generation'

const formula = (overrides: Partial<FormulaPoolEntry> = {}): FormulaPoolEntry => ({
  id: 'f-source',
  latex: 'a^{2} + b^{2} = c^{2}',
  title: 'Pythagore',
  theme: 'trigonometrie',
  subtheme: 'rapports-trigonometriques',
  level: 3,
  difficulty: 2,
  related: [],
  ...overrides,
})

const rngFixed = () => 0.5

describe('generateFormulaQuestions — déterminisme et exclusions', () => {
  const sameTheme: FormulaPoolEntry[] = [
    formula({ id: 'f-a', latex: '\\sin(x)', title: 'Sinus', theme: 'trigonometrie', level: 3, difficulty: 1 }),
    formula({ id: 'f-b', latex: '\\cos(x)', title: 'Cosinus', theme: 'trigonometrie', level: 3, difficulty: 2 }),
    formula({ id: 'f-c', latex: '\\tan(x)', title: 'Tangente', theme: 'trigonometrie', level: 3, difficulty: 3 }),
    formula({ id: 'f-d', latex: 'E = mc^2', title: 'Einstein', theme: 'physique', level: 5, difficulty: 4 }),
  ]

  it('déterministe avec une graine fixe', () => {
    const a = generateFormulaQuestions(formula(), sameTheme, rngFixed)
    const b = generateFormulaQuestions(formula(), sameTheme, rngFixed)
    expect(a).toBeDefined()
    expect(b).toBeDefined()
    expect(a!.options!.map((o) => o.content)).toEqual(b!.options!.map((o) => o.content))
    expect(a!.source).toBe('generated')
  })

  it('aucun distracteur identique à la bonne réponse', () => {
    const q = generateFormulaQuestions(formula(), sameTheme, rngFixed)!
    const good = q.options!.find((o) => o.correct)!.content
    const bad = q.options!.filter((o) => !o.correct).map((o) => o.content)
    expect(bad.some((c) => c === good)).toBe(false)
    expect(bad.length).toBe(3)
  })

  it('distracteurs du même thème uniquement', () => {
    const q = generateFormulaQuestions(formula(), sameTheme, rngFixed)!
    for (const o of q.options!.filter((x) => !x.correct)) {
      expect(o.content).not.toBe('E = mc^2')
    }
  })

  it('exclut la formule elle-même et les LaTeX identiques', () => {
    const q = generateFormulaQuestions(
      formula({ id: 'f-x', latex: '\\sin(x)', title: 'Sinus bis', theme: 'trigonometrie' }),
      [...sameTheme, formula({ id: 'f-dup', latex: '\\sin(x)', title: 'Doublon', theme: 'trigonometrie' })],
      rngFixed,
    )!
    const bad = q.options!.filter((o) => !o.correct).map((o) => o.content)
    expect(bad).not.toContain('\\sin(x)')
  })

  it('exclut inverse-of et special-case-of', () => {
    const source = formula({ id: 'f-inv', related: [{ id: 'f-a', relation: 'inverse-of' }] })
    const q = generateFormulaQuestions(source, sameTheme, rngFixed)!
    const bad = q.options!.filter((o) => !o.correct).map((o) => o.content)
    expect(bad).not.toContain('\\sin(x)')
  })

  it('retourne undefined si moins de 3 distracteurs', () => {
    const q = generateFormulaQuestions(
      formula(),
      [formula({ id: 'f-alone', latex: '\\sin(x)', title: 'S', theme: 'trigonometrie' })],
      rngFixed,
    )
    expect(q).toBeUndefined()
  })

  it('whyWrong nomme le distracteur', () => {
    const q = generateFormulaQuestions(formula(), sameTheme, rngFixed)!
    for (const o of q.options!.filter((x) => !x.correct)) {
      expect(o.whyWrong).toMatch(/^C'est la formule /)
    }
  })
})

describe('exerciseToQuestion', () => {
  it('convertit un exercice numérique en question numeric', () => {
    const q = exerciseToQuestion(
      {
        id: 'exo-1',
        kind: 'numeric',
        answer: { value: 10, tolerance: 0, unit: 'cm' },
        formulas: [{ id: 'pythagore', role: 'main' }],
        taxonomy: { theme: 'trigonometrie' },
      },
      {
        statement: 'Calculez $BC$.',
        hints: ['Indice 1', 'Indice 2', 'Indice 3'],
        solution: 'Solution complète.',
      },
    )
    expect(q).toBeDefined()
    expect(q!.type).toBe('numeric')
    expect(q!.answer).toEqual({ type: 'numeric', value: 10, tolerance: { abs: 0 }, unit: 'cm' })
    expect(q!.hints).toHaveLength(3)
    expect(q!.explanation).toEqual(['Solution complète.'])
    expect(q!.source).toBe('exercise')
  })

  it('indices complétés à 3 entrées quand manquants', () => {
    const q = exerciseToQuestion(
      { id: 'exo-2', kind: 'numeric', answer: { value: 1 }, formulas: [] },
      { statement: 'S', hints: ['un seul'], solution: 'Sol' },
    )
    expect(q!.hints).toEqual(['un seul', '', ''])
  })

  it('ignorera les exercices non numériques', () => {
    const q = exerciseToQuestion(
      { id: 'exo-3', kind: 'qcm', answer: undefined, formulas: [] },
      { statement: 'S', hints: [], solution: 'Sol' },
    )
    expect(q).toBeUndefined()
  })
})

describe('buildFormulaPool', () => {
  it('construit le pool depuis le contenu brut', () => {
    const pool = buildFormulaPool()
    expect(pool.length).toBeGreaterThan(0)
    expect(pool[0]).toMatchObject({ id: expect.any(String), latex: expect.any(String), theme: expect.any(String) })
  })
})
