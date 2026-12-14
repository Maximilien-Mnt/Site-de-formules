// Données de page de thème — logique pure, sans DOM, utilisable au build.
// Retourne le thème, ses sous-thèmes avec comptes, les formules essentielles
// et les thèmes voisins. Aucune interface nouvelle n'est introduite ici.

import { localizedPath, type Lang } from '@/i18n/config'
import { getTheme, listThemes, type Theme } from '@/data/themes'
import { getFormulas, getExercises } from './content'
import { rank as computeRank } from './levels'

export interface ThemeSubthemeCount {
  slug: string
  title: string
  formulaCount: number
  exerciseCount: number
}

export interface ThemeEssential {
  id: string
  title: string
  level: number
  difficulty: number
  rank: number
  url: string
}

export interface ThemeNeighbor {
  slug: string
  title: string
}

export interface ThemePage {
  theme: Theme
  subthemes: ThemeSubthemeCount[]
  essentials: ThemeEssential[]
  neighbors: { prev: ThemeNeighbor | undefined; next: ThemeNeighbor | undefined }
}

function formulaRank(f: { level: number; difficulty: number; stage?: number }): number {
  if (f.stage && f.difficulty) return computeRank(f.stage, f.difficulty)
  return (f.level - 1) * 7 + f.difficulty
}

export function getThemePage(
  subject: string,
  themeSlug: string,
  lang: Lang = 'fr',
): ThemePage | undefined {
  const theme = getTheme(subject, themeSlug)
  if (!theme) return undefined

  const formulas = getFormulas(lang)
  const exercises = getExercises(lang)

  // Sous-thèmes avec comptes de formules et d'exercices.
  const subthemes: ThemeSubthemeCount[] = theme.subthemes.map((s) => {
    const formulaCount = formulas.filter(
      (f) => f.taxonomy?.theme === themeSlug && f.taxonomy?.subtheme === s.slug,
    ).length
    const exerciseCount = exercises.filter(
      (e) => e.taxonomy?.theme === themeSlug && e.taxonomy?.subtheme === s.slug,
    ).length
    return { slug: s.slug, title: s.title, formulaCount, exerciseCount }
  })

  // Formules essentielles : liste manuelle `essentials` si présente, sinon
  // les formules `kind === 'par-coeur'` du thème, triées par rang, 6 au plus.
  let essentialsSource = formulas.filter((f) => f.taxonomy?.theme === themeSlug)
  if (theme.essentials?.length) {
    const ids = new Set(theme.essentials)
    essentialsSource = formulas.filter((f) => ids.has(f.id))
  } else {
    essentialsSource = formulas.filter((f) => f.kind === 'par-coeur' && f.taxonomy?.theme === themeSlug)
  }

  const essentials: ThemeEssential[] = essentialsSource
    .sort((a, b) => formulaRank(a) - formulaRank(b) || a.title.localeCompare(b.title, 'fr'))
    .slice(0, 6)
    .map((f) => ({
      id: f.id,
      title: f.text ? f.text.title : f.id,
      level: f.level,
      difficulty: f.difficulty,
      rank: formulaRank(f),
      url: localizedPath(lang, 'formula', { id: f.id }),
    }))

  // Thèmes voisins (même subject, ordre adjacent).
  const allThemes = listThemes(subject)
  const idx = allThemes.findIndex((t) => t.slug === themeSlug)
  const neighbors: ThemePage['neighbors'] = {
    prev: idx > 0 ? { slug: allThemes[idx - 1].slug, title: allThemes[idx - 1].title } : undefined,
    next:
      idx >= 0 && idx < allThemes.length - 1
        ? { slug: allThemes[idx + 1].slug, title: allThemes[idx + 1].title }
        : undefined,
  }

  return { theme, subthemes, essentials, neighbors }
}
