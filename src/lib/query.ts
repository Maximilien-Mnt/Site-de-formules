// Requête d'URL partagée par les catalogues de formules et d'exercices.
// Logique pure, sans DOM : parseQuery / serializeQuery sont testables et
// garantissent un round-trip fidèle. Les valeurs invalides sont ignorées.

import { validateTaxonomy } from '@/data/themes'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type Sort =
  | 'rank' // rang global (niveau × difficulté) — défaut
  | 'rankDesc'
  | 'alpha' // titre A → Z
  | 'theme' // thème puis titre
  | 'newest' // ajout récent (createdAt, sinon ordre stable)
  | 'levelAsc' // niveau croissant puis titre
  | 'levelDesc' // niveau décroissant puis titre
  | 'difficulty' // difficulté au sein d'un niveau puis titre

export const VALID_SORTS: Sort[] = [
  'rank',
  'rankDesc',
  'alpha',
  'theme',
  'newest',
  'levelAsc',
  'levelDesc',
  'difficulty',
]

export const DEFAULT_SORT: Sort = 'rank'

// Plage de niveaux (borne par la taxonomie utilisée par l'existant : 1-7).
export interface LevelRange {
  min: number
  max: number
}

export const FULL_LEVEL_RANGE: LevelRange = { min: 1, max: 7 }

export type Mastery = 'new' | 'learning' | 'mastered'

export interface Query {
  q: string
  subject: string[]
  domain: string[]
  theme: string[]
  subtheme: string[]
  level: LevelRange | null
  difficulty: number[]
  type: string[] // 'par-coeur' | 'a-retrouver'
  tags: string[]
  hasExercises: boolean
  mastery: Mastery[]
  kind: string[] // exercices uniquement : 'numeric' | 'qcm' | 'open'
  sort: Sort
}

export const defaultQuery: Query = {
  q: '',
  subject: [],
  domain: [],
  theme: [],
  subtheme: [],
  level: null,
  difficulty: [],
  type: [],
  tags: [],
  hasExercises: false,
  mastery: [],
  kind: [],
  sort: DEFAULT_SORT,
}

// ---------------------------------------------------------------------------
// Niveaux
// ---------------------------------------------------------------------------

export function parseLevelRange(value: string | null): LevelRange | null {
  if (!value) return null
  const parts = value.split(',')
  let min: number
  let max: number
  if (parts.length === 2) {
    // Forme héritée « min,max » ou plage explicite « min-max » avec virgule
    min = Number(parts[0])
    max = Number(parts[1])
  } else {
    const dash = value.split('-')
    if (dash.length === 2) {
      min = Number(dash[0])
      max = Number(dash[1])
    } else {
      min = Number(value)
      max = Number(value)
    }
  }
  if (!Number.isFinite(min) || !Number.isFinite(max)) return null
  min = Math.max(1, Math.min(7, min))
  max = Math.max(1, Math.min(7, max))
  if (min > max) return null
  return { min, max }
}

// ---------------------------------------------------------------------------
// Parse / serialize
// ---------------------------------------------------------------------------

export function parseQuery(searchParams: URLSearchParams, subject: string): Query {
  const state: Query = { ...defaultQuery }

  state.q = searchParams.get('q') ?? ''

  const rawSubject = searchParams.get('subject')
  state.subject = rawSubject ? rawSubject.split(',').filter(Boolean) : []

  const domain = searchParams.get('domain')
  state.domain = domain ? domain.split(',').filter(Boolean) : []

  const theme = searchParams.get('theme')
  const rawThemes = theme ? theme.split(',').filter(Boolean) : []
  // Valide les slugs de thème contre la taxonomie du subject.
  state.theme = rawThemes.filter((t) => !!validateTaxonomy(subject, t).theme)

  const subtheme = searchParams.get('subtheme')
  const rawSubthemes = subtheme ? subtheme.split(',').filter(Boolean) : []
  state.subtheme = rawSubthemes.filter((s) => {
    return state.theme.some((t) => !!validateTaxonomy(subject, t, s).subtheme)
  })

  state.level = parseLevelRange(searchParams.get('level'))

  const difficulty = searchParams.get('difficulty')
  state.difficulty = difficulty
    ? difficulty.split(',').map(Number).filter((n) => Number.isFinite(n) && n >= 1 && n <= 5)
    : []

  const type = searchParams.get('type')
  state.type = type ? type.split(',').filter((t) => t === 'par-coeur' || t === 'a-retrouver') : []

  const tags = searchParams.get('tags')
  state.tags = tags ? tags.split(',').filter(Boolean) : []

  state.hasExercises = searchParams.get('exercises') === '1'

  const mastery = searchParams.get('mastery')
  const validMastery: Mastery[] = ['new', 'learning', 'mastered']
  state.mastery = mastery
    ? mastery.split(',').filter((m) => validMastery.includes(m as Mastery)) as Mastery[]
    : []

  const kind = searchParams.get('kind')
  state.kind = kind ? kind.split(',').filter(Boolean) : []

  const sort = searchParams.get('sort')
  state.sort = VALID_SORTS.includes(sort as Sort) ? (sort as Sort) : DEFAULT_SORT

  return state
}

export function serializeQuery(query: Query): string {
  const params = new URLSearchParams()
  if (query.q) params.set('q', query.q)
  if (query.subject.length) params.set('subject', query.subject.join(','))
  if (query.domain.length) params.set('domain', query.domain.join(','))
  if (query.theme.length) params.set('theme', query.theme.join(','))
  if (query.subtheme.length) params.set('subtheme', query.subtheme.join(','))
  if (query.level && !(query.level.min === FULL_LEVEL_RANGE.min && query.level.max === FULL_LEVEL_RANGE.max)) {
    params.set(
      'level',
      query.level.min === query.level.max ? String(query.level.min) : `${query.level.min}-${query.level.max}`,
    )
  }
  if (query.difficulty.length) params.set('difficulty', query.difficulty.join(','))
  if (query.type.length) params.set('type', query.type.join(','))
  if (query.tags.length) params.set('tags', query.tags.join(','))
  if (query.hasExercises) params.set('exercises', '1')
  if (query.mastery.length) params.set('mastery', query.mastery.join(','))
  if (query.kind.length) params.set('kind', query.kind.join(','))
  if (query.sort !== DEFAULT_SORT) params.set('sort', query.sort)
  return params.toString()
}

export function roundTrip(searchParams: URLSearchParams, subject: string): boolean {
  const parsed = parseQuery(searchParams, subject)
  const again = parseQuery(new URLSearchParams(serializeQuery(parsed)), subject)
  return JSON.stringify(again) === JSON.stringify(parsed)
}
