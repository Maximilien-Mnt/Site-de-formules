// Options KaTeX partagées sur tout le site.
// - output htmlAndMathml : copie accessible du LaTeX pour les lecteurs d'écran.
// - throwOnError : true en construction (build), false en exécution (fallback géré par Math).
// - trust: false : aucune macro / commande utilisateur non déclarée.
// - strict: 'error' : rejette les entrées incompatibles LaTeX.
export const KATEX_OPTIONS = {
  output: 'htmlAndMathml' as const,
  trust: false,
  strict: 'error' as const,
} as const;

/** Macros LaTeX communes, déclarées à KaTeX pour éviter tout `trust`. */
export const KATEX_MACROS = {
  // Ensembles numériques
  R: '\\mathbb{R}',
  N: '\\mathbb{N}',
  Z: '\\mathbb{Z}',
  Q: '\\mathbb{Q}',
  C: '\\mathbb{C}',
  // Opérateurs
  abs: '\\left|{#1}\\right|',
  norm: '\\left\\|{#1}\\right\\|',
  vect: '\\overrightarrow{#1}',
  // \dd : d romain (différentielle), \deg : symbole degré
  dd: '\\mathrm{d}',
  deg: '^\\circ',
} as const;
