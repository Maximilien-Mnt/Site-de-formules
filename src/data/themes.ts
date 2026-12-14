// Taxonomie des contenus : subject → thèmes → sous-thèmes.
// Les libellés sont en français (prérequis i18n). Les slugs sont des identifiants
// stables : ils ne changent jamais.
//
// Ce fichier est la source de vérité pour le filtrage par thème/sous-thème.
// check:content vérifie que les slugs de taxonomy.theme / taxonomy.subtheme
// des formules et exercices existent ici.

export interface Subtheme {
  slug: string // identifiant stable, kebab-case ASCII
  title: string // titre affiché (français)
  introduction?: string // introduction courte, peut être vide/absente
  order: number // ordre d'affichage au sein du thème
}

export interface Theme {
  subject: string // matière (ex. 'math')
  slug: string // identifiant stable du thème, kebab-case ASCII
  title: string // titre affiché (français)
  introduction?: string // introduction du thème, peut être vide/absente
  order: number // ordre d'affichage des thèmes au sein d'un subject
  figureId?: string // identifiant de figure/illustration facultatif
  essentials?: string[] // liste manuelle d'identifiants de formules essentielles
  subthemes: Subtheme[]
}

export const MATH_THEMES: Theme[] = [
  {
    subject: 'math',
    slug: 'nombres-calcul',
    title: 'Nombres et calcul',
    order: 1,
    subthemes: [
      { slug: 'entiers-decimaux', title: 'Entiers et décimaux', order: 1 },
      { slug: 'fractions', title: 'Fractions', order: 2 },
      { slug: 'proportionnalite-pourcentages', title: 'Proportionnalité et pourcentages', order: 3 },
      { slug: 'puissances-racines', title: 'Puissances et racines', order: 4 },
    ],
  },
  {
    subject: 'math',
    slug: 'algebre',
    title: 'Algèbre',
    order: 2,
    subthemes: [
      { slug: 'calcul-litteral', title: 'Calcul littéral', order: 1 },
      { slug: 'identites-remarquables', title: 'Identités remarquables', order: 2 },
      { slug: 'equations-inequations', title: 'Équations et inéquations', order: 3 },
      { slug: 'equations-second-degre', title: 'Équations du second degré', order: 4 },
      { slug: 'systemes', title: 'Systèmes', order: 5 },
      { slug: 'polynomes', title: 'Polynômes', order: 6 },
    ],
  },
  {
    subject: 'math',
    slug: 'geometrie',
    title: 'Géométrie',
    order: 3,
    subthemes: [
      { slug: 'figures-planes', title: 'Figures planes', order: 1 },
      { slug: 'triangles', title: 'Triangles', order: 2 },
      { slug: 'cercle', title: 'Cercle', order: 3 },
      { slug: 'geometrie-espace', title: 'Géométrie dans l\'espace', order: 4 },
      { slug: 'vecteurs', title: 'Vecteurs', order: 5 },
      { slug: 'geometrie-analytique', title: 'Géométrie analytique', order: 6 },
    ],
  },
  {
    subject: 'math',
    slug: 'mesures-grandeurs',
    title: 'Mesures et grandeurs',
    order: 4,
    subthemes: [
      { slug: 'longueurs-perimetres', title: 'Longueurs et périmètres', order: 1 },
      { slug: 'aires', title: 'Aires', order: 2 },
      { slug: 'volumes', title: 'Volumes', order: 3 },
      { slug: 'durees-vitesses', title: 'Durées et vitesses', order: 4 },
    ],
  },
  {
    subject: 'math',
    slug: 'trigonometrie',
    title: 'Trigonométrie',
    order: 5,
    subthemes: [
      { slug: 'rapports-trigonometriques', title: 'Rapports trigonométriques', order: 1 },
      { slug: 'cercle-trigonometrique', title: 'Cercle trigonométrique', order: 2 },
      { slug: 'formules-addition', title: 'Formules d\'addition', order: 3 },
    ],
  },
  {
    subject: 'math',
    slug: 'fonctions',
    title: 'Fonctions',
    order: 6,
    subthemes: [
      { slug: 'generalites', title: 'Généralités', order: 1 },
      { slug: 'affines-lineaires', title: 'Affines et linéaires', order: 2 },
      { slug: 'second-degre', title: 'Second degré', order: 3 },
      { slug: 'exponentielle-logarithme', title: 'Exponentielle et logarithme', order: 4 },
    ],
  },
  {
    subject: 'math',
    slug: 'analyse',
    title: 'Analyse',
    order: 7,
    subthemes: [
      { slug: 'limites', title: 'Limites', order: 1 },
      { slug: 'derivation', title: 'Dérivation', order: 2 },
      { slug: 'integration', title: 'Intégration', order: 3 },
      { slug: 'equations-differentielles', title: 'Équations différentielles', order: 4 },
    ],
  },
  {
    subject: 'math',
    slug: 'suites',
    title: 'Suites',
    order: 8,
    subthemes: [
      { slug: 'arithmetiques', title: 'Arithmétiques', order: 1 },
      { slug: 'geometriques', title: 'Géométriques', order: 2 },
      { slug: 'convergence', title: 'Convergence', order: 3 },
    ],
  },
  {
    subject: 'math',
    slug: 'probabilites',
    title: 'Probabilités',
    order: 9,
    subthemes: [
      { slug: 'probabilites-elementaires', title: 'Probabilités élémentaires', order: 1 },
      { slug: 'conditionnelles', title: 'Conditionnelles', order: 2 },
      { slug: 'variables-aleatoires', title: 'Variables aléatoires', order: 3 },
      { slug: 'lois-usuelles', title: 'Lois usuelles', order: 4 },
    ],
  },
  {
    subject: 'math',
    slug: 'statistiques',
    title: 'Statistiques',
    order: 10,
    subthemes: [
      { slug: 'moyennes-dispersion', title: 'Moyennes et dispersion', order: 1 },
      { slug: 'regression', title: 'Régression', order: 2 },
    ],
  },
  {
    subject: 'math',
    slug: 'denombrement',
    title: 'Dénombrement',
    order: 11,
    subthemes: [
      { slug: 'arrangements-combinaisons', title: 'Arrangements et combinaisons', order: 1 },
      { slug: 'formule-binom', title: 'Formule du binôme', order: 2 },
    ],
  },
  {
    subject: 'math',
    slug: 'logique-ensembles',
    title: 'Logique et ensembles',
    order: 12,
    subthemes: [
      { slug: 'logique', title: 'Logique', order: 1 },
      { slug: 'ensembles', title: 'Ensembles', order: 2 },
      { slug: 'applications', title: 'Applications', order: 3 },
    ],
  },
  {
    subject: 'math',
    slug: 'algebre-lineaire',
    title: 'Algèbre linéaire',
    order: 13,
    subthemes: [
      { slug: 'matrices', title: 'Matrices', order: 1 },
      { slug: 'espaces-vectoriels', title: 'Espaces vectoriels', order: 2 },
    ],
  },
  {
    subject: 'math',
    slug: 'arithmetique',
    title: 'Arithmétique',
    order: 14,
    subthemes: [
      { slug: 'divisibilite', title: 'Divisibilité', order: 1 },
      { slug: 'congruences', title: 'Congruences', order: 2 },
    ],
  },
] as const;

// ---------------------------------------------------------------------------
// Index et helpers
// ---------------------------------------------------------------------------

export const THEMES_BY_SUBJECT: Record<string, Theme[]> = {}
for (const t of MATH_THEMES) {
  ;(THEMES_BY_SUBJECT[t.subject] ??= []).push(t)
}

// Ordre des thèmes au sein d'un subject (tri par `order` puis slug pour stabilité).
for (const themes of Object.values(THEMES_BY_SUBJECT)) {
  themes.sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug, 'fr'))
  for (const t of themes) {
    t.subthemes.sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug, 'fr'))
  }
}

export function listThemes(subject: string): Theme[] {
  return THEMES_BY_SUBJECT[subject] ?? []
}

export function getTheme(subject: string, themeSlug: string): Theme | undefined {
  return listThemes(subject).find((t) => t.slug === themeSlug)
}

export function getSubtheme(
  subject: string,
  themeSlug: string,
  subthemeSlug: string,
): Subtheme | undefined {
  const theme = getTheme(subject, themeSlug)
  return theme?.subthemes.find((s) => s.slug === subthemeSlug)
}

export function allThemeSlugs(subject: string): string[] {
  return listThemes(subject).map((t) => t.slug)
}

export function allSubthemeSlugs(subject: string, themeSlug: string): string[] {
  const theme = getTheme(subject, themeSlug)
  return theme?.subthemes.map((s) => s.slug) ?? []
}

export function validateTaxonomy(subject: string, themeSlug: string, subthemeSlug?: string): {
  valid: boolean
  theme: Theme | undefined
  subtheme: Subtheme | undefined
} {
  const theme = getTheme(subject, themeSlug)
  if (!theme) return { valid: false, theme: undefined, subtheme: undefined }
  if (!subthemeSlug) return { valid: true, theme, subtheme: undefined }
  const subtheme = getSubtheme(subject, themeSlug, subthemeSlug)
  return { valid: !!subtheme, theme, subtheme }
}

export type ThemeShape = Theme
export type SubthemeShape = Subtheme
