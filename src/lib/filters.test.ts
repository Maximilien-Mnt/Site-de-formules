import { describe, it, expect } from 'vitest'
import {
  parseFilters,
  serializeFilters,
  filterFormulas,
  sortFormulas,
  facetCounts,
  parseLevelRange,
  type FilterState,
  type SearchFormula,
} from './filters'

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

describe('parseLevelRange', () => {
  it('parse une plage « min-max »', () => {
    expect(parseLevelRange('2-4')).toEqual({ min: 2, max: 4 })
  })

  it('parse une valeur unique', () => {
    expect(parseLevelRange('5')).toEqual({ min: 5, max: 5 })
  })

  it('borne les valeurs entre 1 et 7', () => {
    expect(parseLevelRange('0-10')).toEqual({ min: 1, max: 7 })
  })

  it('retourne null pour une plage invalide (min > max)', () => {
    expect(parseLevelRange('5-3')).toBeNull()
  })

  it('retourne null pour une valeur non numérique', () => {
    expect(parseLevelRange('abc')).toBeNull()
    expect(parseLevelRange('')).toBeNull()
  })
})

describe('parseFilters / serializeFilters', () => {
  it('retourne l\'état par défaut pour une query vide', () => {
    const state = parseFilters(new URLSearchParams(''))
    expect(state).toEqual({
      q: '',
      subject: [],
      domain: [],
      theme: [],
      subtheme: [],
      level: null,
      difficulty: [],
      type: [],
      tags: [],
      hasGraph: false,
      hasProof: false,
      hasHistory: false,
      hasExercises: false,
      mastery: [],
      kind: [],
      progress: false,
      sort: 'rank',
    })
  })

  it('parse tous les filtres', () => {
    const state = parseFilters(
      new URLSearchParams(
        'q=trigo&subject=math&domain=trigonometry&level=3-5&difficulty=2,4&graph=1&proof=1&history=1&exercises=1&progress=1&sort=difficulty',
      ),
    )
    expect(state.q).toBe('trigo')
    expect(state.subject).toEqual(['math'])
    expect(state.domain).toEqual(['trigonometry'])
    expect(state.level).toEqual({ min: 3, max: 5 })
    expect(state.difficulty).toEqual([2, 4])
    expect(state.hasGraph).toBe(true)
    expect(state.hasProof).toBe(true)
    expect(state.hasHistory).toBe(true)
    expect(state.hasExercises).toBe(true)
    expect(state.progress).toBe(true)
    expect(state.sort).toBe('difficulty')
  })

  it('ignore les valeurs de tri invalides', () => {
    const state = parseFilters(new URLSearchParams('sort=inconnu'))
    expect(state.sort).toBe('rank')
  })

  it('est stable par sérialisation (round-trip)', () => {
    const state = parseFilters(
      new URLSearchParams('q=sin&domain=trigonometry&level=4-6&difficulty=1,3&graph=1&sort=levelDesc'),
    )
    const again = parseFilters(new URLSearchParams(serializeFilters(state)))
    expect(again).toEqual(state)
  })

  it('ne sérialise pas les valeurs par défaut', () => {
    const state: FilterState = {
      q: '',
      subject: [],
      domain: [],
      level: null,
      difficulty: [],
      hasGraph: false,
      hasProof: false,
      hasHistory: false,
      hasExercises: false,
      progress: false,
      sort: 'alpha',
    }
    expect(serializeFilters(state)).toBe('')
  })

  it('sérialise une plage de niveau unique sans tiret', () => {
    const state = parseFilters(new URLSearchParams('level=3'))
    expect(serializeFilters(state)).toBe('level=3')
  })

  it('sérialise une plage de niveau complète (tout) sans paramètre level', () => {
    const state = parseFilters(new URLSearchParams('level=1-7'))
    expect(serializeFilters(state)).toBe('')
  })
})

describe('filterFormulas', () => {
  const formulas: SearchFormula[] = [
    makeFormula({ id: 'a', title: 'Aire', domain: 'geometry', level: 2, difficulty: 1, graph: true, hasProof: true, hasHistory: false, hasExercises: true, originYear: -300 }),
    makeFormula({ id: 'b', title: 'Binomiale', domain: 'algebra', level: 4, difficulty: 3, graph: false, hasProof: false, hasHistory: true, hasExercises: false, originYear: 1665 }),
    makeFormula({ id: 'c', title: 'Cosinus', domain: 'trigonometry', level: 5, difficulty: 4, graph: true, hasProof: true, hasHistory: true, hasExercises: true, originYear: undefined }),
  ]

  it('ne filtre rien par défaut', () => {
    const state = parseFilters(new URLSearchParams(''))
    expect(filterFormulas(formulas, state).map((f) => f.id)).toEqual(['a', 'b', 'c'])
  })

  it('filtre par domaine et niveau', () => {
    const state = parseFilters(new URLSearchParams('domain=algebra&level=4'))
    expect(filterFormulas(formulas, state).map((f) => f.id)).toEqual(['b'])
  })

  it('filtre par difficulté et présence de graphe', () => {
    const state = parseFilters(new URLSearchParams('difficulty=1,4&graph=1'))
    expect(filterFormulas(formulas, state).map((f) => f.id)).toEqual(['a', 'c'])
  })

  it('filtre par preuve, histoire et exercices', () => {
    const state = parseFilters(new URLSearchParams('proof=1&history=1&exercises=1'))
    expect(filterFormulas(formulas, state).map((f) => f.id)).toEqual(['c'])
  })

  it('filtre par progression (ensemble d\'ids)', () => {
    const state = parseFilters(new URLSearchParams('progress=1'))
    const progressIds = new Set(['a', 'c'])
    expect(filterFormulas(formulas, state, { progressIds }).map((f) => f.id)).toEqual(['a', 'c'])
  })

  it('ne retourne rien si aucun ne correspond', () => {
    const state = parseFilters(new URLSearchParams('domain=arithmetic'))
    expect(filterFormulas(formulas, state)).toEqual([])
  })
})

describe('sortFormulas', () => {
  const formulas: SearchFormula[] = [
    makeFormula({ id: 'a', title: 'Zeta', level: 5, difficulty: 5, originYear: 1900 }),
    makeFormula({ id: 'b', title: 'Alpha', level: 2, difficulty: 1, originYear: -300 }),
    makeFormula({ id: 'c', title: 'Bêta', level: 2, difficulty: 3, originYear: undefined }),
    makeFormula({ id: 'd', title: 'Gamma', level: 4, difficulty: 2, originYear: 1665 }),
  ]

  it('tri alphabétique insensible à la casse et aux accents', () => {
    expect(sortFormulas(formulas, 'alpha').map((f) => f.id)).toEqual(['b', 'c', 'd', 'a'])
  })

  it('tri par niveau croissant puis titre', () => {
    expect(sortFormulas(formulas, 'levelAsc').map((f) => f.id)).toEqual(['b', 'c', 'd', 'a'])
  })

  it('tri par niveau décroissant puis titre', () => {
    expect(sortFormulas(formulas, 'levelDesc').map((f) => f.id)).toEqual(['a', 'd', 'b', 'c'])
  })

  it('tri par difficulté puis niveau puis titre', () => {
    expect(sortFormulas(formulas, 'difficulty').map((f) => f.id)).toEqual(['b', 'd', 'c', 'a'])
  })

  it('tri oldest : formules sans année en dernier', () => {
    expect(sortFormulas(formulas, 'oldest').map((f) => f.id)).toEqual(['b', 'd', 'a', 'c'])
  })
})

describe('sortFormulas (nouveaux tris)', () => {
  const formulas: SearchFormula[] = [
    makeFormula({ id: 'a', title: 'Zeta', level: 5, difficulty: 2, taxonomy: { theme: 'algebre' } }),
    makeFormula({ id: 'b', title: 'Alpha', level: 2, difficulty: 1, taxonomy: { theme: 'geometrie' } }),
    makeFormula({ id: 'c', title: 'Bêta', level: 2, difficulty: 3, taxonomy: { theme: 'geometrie', subtheme: 'triangles' } }),
  ]

  it('tri par rang (niveau puis difficulté)', () => {
    expect(sortFormulas(formulas, 'rank').map((f) => f.id)).toEqual(['b', 'c', 'a'])
  })

  it('tri par rang décroissant', () => {
    expect(sortFormulas(formulas, 'rankDesc').map((f) => f.id)).toEqual(['a', 'c', 'b'])
  })

  it('tri par thème puis titre', () => {
    expect(sortFormulas(formulas, 'theme').map((f) => f.id)).toEqual(['a', 'b', 'c'])
  })
})

describe('facetCounts', () => {
  const formulas: SearchFormula[] = [
    makeFormula({ id: 'a', title: 'A', subject: 'math', level: 2, difficulty: 1, taxonomy: { theme: 'geometrie' }, tags: ['cercle'], kind: undefined, graph: false, hasProof: false, hasHistory: false, hasExercises: false }),
    makeFormula({ id: 'b', title: 'B', subject: 'math', level: 2, difficulty: 2, taxonomy: { theme: 'geometrie', subtheme: 'triangles' }, tags: ['triangles'], kind: undefined, graph: false, hasProof: false, hasHistory: false, hasExercises: false }),
    makeFormula({ id: 'c', title: 'C', subject: 'math', level: 4, difficulty: 3, taxonomy: { theme: 'algebre' }, tags: ['cercle'], kind: undefined, graph: false, hasProof: false, hasHistory: false, hasExercises: false }),
  ]

  const state = parseFilters(new URLSearchParams(''))

  it('sans filtre, chaque facette compte tous les items', () => {
    const c = facetCounts(formulas, state)
    expect(c.subject).toEqual({ math: 3 })
    expect(c.theme).toEqual({ geometrie: 2, algebre: 1 })
    expect(c.level).toEqual({ '2': 2, '4': 1 })
    expect(c.tags).toEqual({ cercle: 2, triangles: 1 })
  })

  it('filtre par thème : les autres facettes ne comptent que ce thème', () => {
    const s = parseFilters(new URLSearchParams('theme=geometrie'))
    const c = facetCounts(formulas, s)
    expect(c.subtheme).toEqual({ triangles: 1 })
    expect(c.level).toEqual({ '2': 2 })
  })

  it('filtre par thème : la facette niveau montre la répartition des niveaux de ce thème', () => {
    const s = parseFilters(new URLSearchParams('theme=geometrie'))
    const c = facetCounts(formulas, s)
    expect(c.level).toEqual({ '2': 2 })
    expect(c.theme).toEqual({ geometrie: 2 })
  })
})