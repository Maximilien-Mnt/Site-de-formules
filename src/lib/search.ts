import MiniSearch from "minisearch"
import { SYNONYMS_FR } from "@/data/synonyms-fr"
import type { SearchFormula } from "./filters"
import type { SearchExercise } from "./exercise-filters"

// Normalisation de la recherche : insensible à la casse ET aux accents
// (décomposition NFD + suppression des marques diacritiques), ponctuation
// remplacée par des espaces. Appliquée à l'indexation et à la requête.
function stripDiacritics(text: string): string {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
}

export function normalizeText(text: string): string {
  return stripDiacritics(text.toLowerCase())
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

// const SEARCH_FIELDS = ["title", "aliases", "keywords", "summary"]
// const SEARCH_BOOST = { title: 2, aliases: 1.5, keywords: 1.2, summary: 1 }

export function createSearchIndex(formulas: readonly SearchFormula[]): MiniSearch<SearchFormula> {
  const index = new MiniSearch<SearchFormula>({
    fields: ["title", "aliases", "keywords", "summary", "tags", "symbolNames"],
    storeFields: [
      "id",
      "title",
      "summary",
      "keywords",
      "aliases",
      "subject",
      "domain",
      "level",
      "difficulty",
      "topics",
      "tags",
      "symbolNames",
      "latex",
      "originYear",
      "graph",
      "hasProof",
      "hasHistory",
      "hasExercises",
      "url",
    ],
    synonyms: SYNONYMS_FR,
    processTerm: (term) => normalizeText(term),
    searchOptions: {
      prefix: true,
      fuzzy: 0,
    },
  })
  index.addAll(formulas)
  return index
}

export function searchFormulas(index: MiniSearch<SearchFormula>, q: string): SearchFormula[] {
  const normalized = normalizeText(q)
  if (!normalized) return []
  const seen = new Set<string>()
  const out: SearchFormula[] = []
  const add = (res: unknown[]) => {
    for (const r of res as unknown as SearchFormula[]) {
      if (!seen.has(r.id)) {
        seen.add(r.id)
        out.push(r)
      }
    }
  }
  // Recherche sur le query normalisé (ET entre les termes), puis expansion
  // avec les synonymes français (OR) pour retrouver p. ex. 'delta' depuis
  // 'discriminant' et inversement.
  add(index.search(normalized, { prefix: true, fuzzy: 0 }))
  for (const term of normalized.split(' ')) {
    for (const syn of SYNONYMS_FR[term] ?? []) {
      add(index.search(syn, { prefix: true, fuzzy: 0 }))
    }
  }
  return out
}

// ---------------------------------------------------------------------------
// Index de recherche du catalogue d'exercices (champs : titre + énoncé).
// ---------------------------------------------------------------------------

export function createExerciseSearchIndex(exercises: readonly SearchExercise[]): MiniSearch<SearchExercise> {
  const index = new MiniSearch<SearchExercise>({
    fields: ["title", "statement", "id"],
    storeFields: [
      "id",
      "title",
      "statement",
      "subject",
      "domain",
      "level",
      "difficulty",
      "kind",
      "estimatedMinutes",
      "url",
    ],
    processTerm: (term) => normalizeText(term),
    searchOptions: {
      prefix: true,
      fuzzy: 0,
    },
  })
  index.addAll(exercises)
  return index
}

export function searchExercises(index: MiniSearch<SearchExercise>, q: string): SearchExercise[] {
  const normalized = normalizeText(q)
  if (!normalized) return []
  const seen = new Set<string>()
  const out: SearchExercise[] = []
  const add = (res: unknown[]) => {
    for (const r of res as unknown as SearchExercise[]) {
      if (!seen.has(r.id)) {
        seen.add(r.id)
        out.push(r)
      }
    }
  }
  add(index.search(normalized, { prefix: true, fuzzy: 0 }))
  for (const term of normalized.split(' ')) {
    for (const syn of SYNONYMS_FR[term] ?? []) {
      add(index.search(syn, { prefix: true, fuzzy: 0 }))
    }
  }
  return out
}
