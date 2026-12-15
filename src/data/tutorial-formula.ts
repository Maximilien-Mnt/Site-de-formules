// Tutoriel « Comment lire une formule » — structure de données uniquement.
// Les champs title/text/symbols sont volontairement laissés vides : le contenu
// (relu, reviewed) sera rédigé dans une tâche de contenu séparée. Ne pas écrire
// ici de texte inventé.

export interface TutorialSection {
  /** Identifiant stable, kebab-case ASCII. */
  id: string
  /** Titre localisé (à remplir). */
  title: string
  /** Texte (Markdown + LaTeX entre $…$ / $$…$$). À remplir. */
  text: string
  /** Slugs de symboles à lier depuis le catalogue de symboles. */
  symbols: string[]
}

/** Sections du tuto « Comment lire une formule », à remplir. */
export const READ_FORMULA_TUTORIAL: readonly TutorialSection[] = [
  { id: 'structure', title: '', text: '', symbols: [] },
  { id: 'symboles', title: '', text: '', symbols: [] },
  { id: 'notations', title: '', text: '', symbols: [] },
  { id: 'lecture-a-voix-haute', title: '', text: '', symbols: [] },
]

/** Références vides par section pour faciliter le remplissage (id -> slugs). */
export const TUTORIAL_DEFAULT_SYMBOLS: Record<TutorialSection['id'], string[]> = {
  'structure': [],
  'symboles': [],
  'notations': [],
  'lecture-a-voix-haute': [],
}