// Filtres, tris et recherche du catalogue d'exercices.
// Même logique que le catalogue de formules (lib/filters.ts) : état dans
// l'URL, logique pure testable, aucun DOM.
// Le cœur de la requête (Query, parseQuery, serializeQuery) est partagé dans
// ./query.ts.

import {
  parseQuery as parseBaseQuery,
  serializeQuery as serializeBaseQuery,
  type Query,
  type Sort,
  type LevelRange,
  type Mastery,
  FULL_LEVEL_RANGE,
  defaultQuery,
} from './query'

export { parseLevelRange, type LevelRange, FULL_LEVEL_RANGE } from './query'

export type ExerciseKind = 'numeric' | 'qcm' | 'open'

export interface SearchExercise {
  id: string
  title: string
  statement: string
  subject: string
  domain: string
  level: number
  difficulty: number
  kind: ExerciseKind
  estimatedMinutes: number
  tags?: string[]
  taxonomy?: { theme: string; subtheme?: string }
  createdAt?: string
  url: string
}

export interface ExerciseFilterState extends Query {
  kind: ExerciseKind[]
}

export const EXERCISE_KINDS: readonly ExerciseKind[] = ['numeric', 'qcm', 'open']

export const defaultExerciseState: ExerciseFilterState = {
  ...defaultQuery,
  kind: [],
}

export function parseExerciseFilters(searchParams: URLSearchParams): ExerciseFilterState {
  const rawSubject = searchParams.get('subject')
  const subjects = rawSubject ? rawSubject.split(',').filter(Boolean) : []
  const subject = subjects[0] ?? 'math'
  const base = parseBaseQuery(searchParams, subject)
  const kind = searchParams.get('kind')
  return {
    ...base,
    kind: kind ? kind.split(',').filter((k) => EXERCISE_KINDS.includes(k as ExerciseKind)) : [],
  }
}

export function serializeExerciseFilters(state: ExerciseFilterState): string {
  const params = new URLSearchParams(serializeBaseQuery(state))
  if (state.kind.length) params.set('kind', state.kind.join(','))
  return params.toString()
}

export function filterExercises(exercises: readonly SearchExercise[], state: ExerciseFilterState): SearchExercise[] {
  return exercises.filter((e) => {
    if (state.subject.length && !state.subject.includes(e.subject)) return false
    if (state.theme.length && !state.theme.includes(e.taxonomy?.theme ?? '')) return false
    if (state.subtheme.length && !state.subtheme.includes(e.taxonomy?.subtheme ?? '')) return false
    if (state.level && (e.level < state.level.min || e.level > state.level.max)) return false
    if (state.difficulty.length && !state.difficulty.includes(e.difficulty)) return false
    if (state.kind.length && !state.kind.includes(e.kind)) return false
    if (state.tags.length && !state.tags.some((t) => (e.tags ?? []).includes(t))) return false
    return true
  })
}

export function sortExercises(exercises: readonly SearchExercise[], sort: Sort): SearchExercise[] {
  const out = [...exercises]
  switch (sort) {
    case 'rank':
      out.sort((a, b) => (a.level - b.level) || (a.difficulty - b.difficulty) || a.title.localeCompare(b.title, 'fr'))
      break
    case 'rankDesc':
      out.sort((a, b) => (b.level - a.level) || (b.difficulty - a.difficulty) || a.title.localeCompare(b.title, 'fr'))
      break
    case 'alpha':
      out.sort((a, b) => a.title.localeCompare(b.title, 'fr', { sensitivity: 'base' }))
      break
    case 'levelAsc':
      out.sort((a, b) => a.level - b.level || a.title.localeCompare(b.title, 'fr'))
      break
    case 'levelDesc':
      out.sort((a, b) => b.level - a.level || a.title.localeCompare(b.title, 'fr'))
      break
    case 'difficulty':
      out.sort((a, b) => a.difficulty - b.difficulty || a.level - b.level || a.title.localeCompare(b.title, 'fr'))
      break
    case 'theme':
      out.sort(
        (a, b) =>
          (a.taxonomy?.theme ?? '').localeCompare(b.taxonomy?.theme ?? '', 'fr') ||
          (a.taxonomy?.subtheme ?? '').localeCompare(b.taxonomy?.subtheme ?? '', 'fr') ||
          a.title.localeCompare(b.title, 'fr'),
      )
      break
    case 'newest':
      out.sort((a, b) => {
        const da = a.createdAt ? new Date(a.createdAt).getTime() : 0
        const db = b.createdAt ? new Date(b.createdAt).getTime() : 0
        return db - da || a.title.localeCompare(b.title, 'fr')
      })
      break
  }
  return out
}

// ---------------------------------------------------------------------------
// Comptes de facettes du catalogue d'exercices.
// ---------------------------------------------------------------------------

export interface ExerciseFacetCounts {
  subject: Record<string, number>
  theme: Record<string, number>
  subtheme: Record<string, number>
  level: Record<string, number>
  difficulty: Record<number, number>
  kind: Record<string, number>
  tags: Record<string, number>
}

export function facetExercisesCounts(
  exercises: readonly SearchExercise[],
  state: ExerciseFilterState,
): ExerciseFacetCounts {
  const counts: ExerciseFacetCounts = {
    subject: {},
    theme: {},
    subtheme: {},
    level: {},
    difficulty: {},
    kind: {},
    tags: {},
  }

  const matchesAllBut = (e: SearchExercise, facet: keyof ExerciseFacetCounts): boolean => {
    if (state.subject.length && facet !== 'subject' && !state.subject.includes(e.subject)) return false
    if (state.theme.length && facet !== 'theme' && !state.theme.includes(e.taxonomy?.theme ?? '')) return false
    if (state.subtheme.length && facet !== 'subtheme' && !state.subtheme.includes(e.taxonomy?.subtheme ?? '')) return false
    if (state.level && facet !== 'level' && (e.level < state.level.min || e.level > state.level.max)) return false
    if (state.difficulty.length && facet !== 'difficulty' && !state.difficulty.includes(e.difficulty)) return false
    if (state.kind.length && facet !== 'kind' && !state.kind.includes(e.kind)) return false
    if (state.tags.length && facet !== 'tags' && !state.tags.some((t) => (e.tags ?? []).includes(t))) return false
    return true
  }

  for (const e of exercises) {
    if (matchesAllBut(e, 'subject')) counts.subject[e.subject] = (counts.subject[e.subject] ?? 0) + 1
    if (matchesAllBut(e, 'theme')) {
      const t = e.taxonomy?.theme ?? ''
      counts.theme[t] = (counts.theme[t] ?? 0) + 1
    }
    if (matchesAllBut(e, 'subtheme')) {
      const s = e.taxonomy?.subtheme ?? ''
      counts.subtheme[s] = (counts.subtheme[s] ?? 0) + 1
    }
    if (matchesAllBut(e, 'level')) counts.level[String(e.level)] = (counts.level[String(e.level)] ?? 0) + 1
    if (matchesAllBut(e, 'difficulty')) counts.difficulty[e.difficulty] = (counts.difficulty[e.difficulty] ?? 0) + 1
    if (matchesAllBut(e, 'kind')) counts.kind[e.kind] = (counts.kind[e.kind] ?? 0) + 1
    if (matchesAllBut(e, 'tags')) {
      for (const tag of e.tags ?? []) counts.tags[tag] = (counts.tags[tag] ?? 0) + 1
    }
  }

  return counts
}