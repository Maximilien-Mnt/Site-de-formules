// Filtres, tris et recherche du catalogue de formules.
// Même logique que le catalogue d'exercices (lib/exercise-filters.ts) : état
// dans l'URL, logique pure testable, aucun DOM.
// Le cœur de la requête (Query, parseQuery, serializeQuery) est partagé dans
// ./query.ts ; ce fichier ajoute les champs spécifiques aux formules
// (graphes, preuves, histoire, progression) et le filtrage/tri par thème.

import { validateTaxonomy } from '@/data/themes'
import {
  parseQuery as parseBaseQuery,
  serializeQuery as serializeBaseQuery,
  type Query,
  type Sort,
  type Mastery,
  FULL_LEVEL_RANGE,
  defaultQuery,
} from './query'

export { parseLevelRange, type LevelRange, FULL_LEVEL_RANGE } from './query'

export type Sort =
  | 'rank'
  | 'rankDesc'
  | 'alpha'
  | 'theme'
  | 'newest'
  | 'levelAsc'
  | 'levelDesc'
  | 'difficulty'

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

export interface SearchFormula {
  id: string
  title: string
  summary: string
  keywords: string[]
  aliases: string[]
  subject: string
  domain: string
  level: number
  difficulty: number
  topics: string[]
  tags?: string[]
  symbolNames?: string[]
  latex: string
  originYear?: number
  createdAt?: string
  graph: boolean
  hasProof: boolean
  hasHistory: boolean
  hasExercises: boolean
  taxonomy?: { theme: string; subtheme?: string }
  kind?: 'par-coeur' | 'a-retrouver'
  url: string
}

export interface FilterState extends Query {
  hasGraph: boolean
  hasProof: boolean
  hasHistory: boolean
  progress: boolean
}

export const defaultState: FilterState = {
  ...defaultQuery,
  hasGraph: false,
  hasProof: false,
  hasHistory: false,
  progress: false,
}

export function parseFilters(searchParams: URLSearchParams): FilterState {
  const rawSubject = searchParams.get('subject')
  const subjects = rawSubject ? rawSubject.split(',').filter(Boolean) : []
  const subject = subjects[0] ?? 'math'
  const base = parseBaseQuery(searchParams, subject)
  return {
    ...base,
    hasGraph: searchParams.get('graph') === '1',
    hasProof: searchParams.get('proof') === '1',
    hasHistory: searchParams.get('history') === '1',
    progress: searchParams.get('progress') === '1',
  }
}

export function serializeFilters(state: FilterState): string {
  const params = new URLSearchParams(serializeBaseQuery(state))
  if (state.hasGraph) params.set('graph', '1')
  if (state.hasProof) params.set('proof', '1')
  if (state.hasHistory) params.set('history', '1')
  if (state.progress) params.set('progress', '1')
  return params.toString()
}

export function filterFormulas(
  formulas: SearchFormula[],
  state: FilterState,
  context?: { progressIds?: ReadonlySet<string>; masteryById?: ReadonlyMap<string, Mastery> },
): SearchFormula[] {
  return formulas.filter((f) => {
    if (state.subject.length && !state.subject.includes(f.subject)) return false
    if (state.theme.length && !state.theme.includes(f.taxonomy?.theme ?? '')) return false
    if (state.subtheme.length && !state.subtheme.includes(f.taxonomy?.subtheme ?? '')) return false
    if (state.level && (f.level < state.level.min || f.level > state.level.max)) return false
    if (state.difficulty.length && !state.difficulty.includes(f.difficulty)) return false
    if (state.type.length && !state.type.includes(f.kind ?? '')) return false
    if (state.tags.length && !state.tags.some((t) => (f.tags ?? []).includes(t))) return false
    if (state.hasGraph && !f.graph) return false
    if (state.hasProof && !f.hasProof) return false
    if (state.hasHistory && !f.hasHistory) return false
    if (state.hasExercises && !f.hasExercises) return false
    if (state.progress && !(context?.progressIds?.has(f.id))) return false
    if (state.mastery.length && context?.masteryById) {
      const m = context.masteryById.get(f.id)
      if (!m || !state.mastery.includes(m)) return false
    }
    return true
  })
}

export function sortFormulas(formulas: SearchFormula[], sort: Sort): SearchFormula[] {
  const out = [...formulas]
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
          a.taxonomy.theme.localeCompare(b.taxonomy.theme, 'fr') ||
          (a.taxonomy.subtheme ?? '').localeCompare(b.taxonomy.subtheme ?? '', 'fr') ||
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
// Comptes de facettes : pour chaque facet, on compte les items qui
// correspondent à tous les *autres* filtres actifs (sauf celui mesuré).
// ---------------------------------------------------------------------------

export interface FacetCounts {
  subject: Record<string, number>
  theme: Record<string, number>
  subtheme: Record<string, number>
  level: Record<string, number>
  difficulty: Record<number, number>
  type: Record<string, number>
  tags: Record<string, number>
}

export function facetCounts(formulas: SearchFormula[], state: FilterState): FacetCounts {
  const counts: FacetCounts = {
    subject: {},
    theme: {},
    subtheme: {},
    level: {},
    difficulty: {},
    type: {},
    tags: {},
  }

  const matchesAllBut = (f: SearchFormula, facet: keyof FacetCounts): boolean => {
    if (state.subject.length && facet !== 'subject' && !state.subject.includes(f.subject)) return false
    if (state.theme.length && facet !== 'theme' && !state.theme.includes(f.taxonomy?.theme ?? '')) return false
    if (state.subtheme.length && facet !== 'subtheme' && !state.subtheme.includes(f.taxonomy?.subtheme ?? '')) return false
    if (state.level && facet !== 'level' && (f.level < state.level.min || f.level > state.level.max)) return false
    if (state.difficulty.length && facet !== 'difficulty' && !state.difficulty.includes(f.difficulty)) return false
    if (state.type.length && facet !== 'type' && !state.type.includes(f.kind ?? '')) return false
    if (state.tags.length && facet !== 'tags' && !state.tags.some((t) => (f.tags ?? []).includes(t))) return false
    if (state.hasGraph && !f.graph) return false
    if (state.hasProof && !f.hasProof) return false
    if (state.hasHistory && !f.hasHistory) return false
    if (state.hasExercises && !f.hasExercises) return false
    return true
  }

  for (const f of formulas) {
    if (matchesAllBut(f, 'subject')) counts.subject[f.subject] = (counts.subject[f.subject] ?? 0) + 1
    if (matchesAllBut(f, 'theme')) {
      const t = f.taxonomy?.theme ?? ''
      counts.theme[t] = (counts.theme[t] ?? 0) + 1
    }
    if (matchesAllBut(f, 'subtheme')) {
      const s = f.taxonomy?.subtheme ?? ''
      counts.subtheme[s] = (counts.subtheme[s] ?? 0) + 1
    }
    if (matchesAllBut(f, 'level')) counts.level[String(f.level)] = (counts.level[String(f.level)] ?? 0) + 1
    if (matchesAllBut(f, 'difficulty')) counts.difficulty[f.difficulty] = (counts.difficulty[f.difficulty] ?? 0) + 1
    if (matchesAllBut(f, 'type')) {
      const k = f.kind ?? ''
      counts.type[k] = (counts.type[k] ?? 0) + 1
    }
    if (matchesAllBut(f, 'tags')) {
      for (const tag of f.tags ?? []) counts.tags[tag] = (counts.tags[tag] ?? 0) + 1
    }
  }

  return counts
}

