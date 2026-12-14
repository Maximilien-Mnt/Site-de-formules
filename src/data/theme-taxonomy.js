// Slugs de thèmes et sous-thèmes valides, extraits de src/data/themes.ts.
// Utilisé par scripts/check-content.mjs pour valider les références taxonomy.
export const THEME_SUBTHEMES = {
  math: {
    'nombres-calcul': ['entiers-decimaux', 'fractions', 'proportionnalite-pourcentages', 'puissances-racines'],
    'algebre': ['calcul-litteral', 'identites-remarquables', 'equations-inequations', 'equations-second-degre', 'systemes', 'polynomes'],
    'geometrie': ['figures-planes', 'triangles', 'cercle', 'geometrie-espace', 'vecteurs', 'geometrie-analytique'],
    'mesures-grandeurs': ['longueurs-perimetres', 'aires', 'volumes', 'durees-vitesses'],
    'trigonometrie': ['rapports-trigonometriques', 'cercle-trigonometrique', 'formules-addition'],
    'fonctions': ['generalites', 'affines-lineaires', 'second-degre', 'exponentielle-logarithme'],
    'analyse': ['limites', 'derivation', 'integration', 'equations-differentielles'],
    'suites': ['arithmetiques', 'geometriques', 'convergence'],
    'probabilites': ['probabilites-elementaires', 'conditionnelles', 'variables-aleatoires', 'lois-usuelles'],
    'statistiques': ['moyennes-dispersion', 'regression'],
    'denombrement': ['arrangements-combinaisons', 'formule-binom'],
    'logique-ensembles': ['logique', 'ensembles', 'applications'],
    'algebre-lineaire': ['matrices', 'espaces-vectoriels'],
    'arithmetique': ['divisibilite', 'congruences'],
  },
}
