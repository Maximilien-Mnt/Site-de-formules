# Rapport de migration — taxonomie (thèmes / sous-thèmes)

Généré le 2026-12-14T21:45:13.406Z
Mode : ÉCRITURE

154 formule(s), 403 exercice(s) analysé(s).
146 formule(s) mappée(s), 31 cas ambigu(s), 526 fichier(s) écrit(s).

## Table de correspondance appliquée (ancien → nouveau)

- `calcul-de-base` → `theme: nombres-calcul`
- `fractions-proportionnalite` → `theme: nombres-calcul`
- `puissances-racines` → `theme: nombres-calcul`, `subtheme: puissances-racines`
- `perimetres-aires-volumes` → `theme: mesures-grandeurs`
- `geometrie-plane-classique` → `theme: geometrie`
- `geometrie-analytique-plan` → `theme: geometrie`, `subtheme: geometrie-analytique`
- `geometrie-espace` → `theme: geometrie`, `subtheme: geometrie-espace`
- `triangle-quelconque` → `theme: geometrie`, `subtheme: triangles`
- `triangle-rectangle-trigo-base` → `theme: trigonometrie`, `subtheme: rapports-trigonometriques`
- `trigonometrie-plane` → `theme: trigonometrie`
- `premier-degre` → `theme: algebre`, `subtheme: equations-inequations`
- `identites-developpements` → `theme: algebre`, `subtheme: identites-remarquables`
- `second-degre` → `theme: algebre`, `subtheme: equations-second-degre`
- `etude-de-fonctions` → `theme: fonctions`
- `exponentielles-logarithmes` → `theme: fonctions`, `subtheme: exponentielle-logarithme`
- `limites-continuite` → `theme: analyse`, `subtheme: limites`
- `derivees` → `theme: analyse`, `subtheme: derivation`
- `calcul-integral` → `theme: analyse`, `subtheme: integration`
- `analyse-avancee` → `theme: analyse`, `subtheme: equations-differentielles`
- `suites-series` → `theme: suites`
- `probabilites` → `theme: probabilites`
- `statistiques-lois` → `theme: statistiques`
- `denombrement` → `theme: denombrement`
- `matrices-determinants` → `theme: algebre-lineaire`, `subtheme: matrices`
- `nombres-complexes` → NON MAPPÉ (ambigu)
- `arithmetique-nombres` → `theme: arithmetique`

## Cas ambigus / non mappés (à décider manuellement)

Chaque ligne : fichier · id · champ · valeur actuelle · raison.

- `formulas/module-complexe.yaml` · `module-complexe` · `taxonomy` · actuel : nombres-complexes · ancien thème « nombres-complexes » sans correspondance dans la nouvelle taxonomie
- `formulas/forme-polaire-conversion.yaml` · `forme-polaire-conversion` · `taxonomy` · actuel : nombres-complexes · ancien thème « nombres-complexes » sans correspondance dans la nouvelle taxonomie
- `formulas/produit-quotient-complexes.yaml` · `produit-quotient-complexes` · `taxonomy` · actuel : nombres-complexes · ancien thème « nombres-complexes » sans correspondance dans la nouvelle taxonomie
- `formulas/forme-trigonometrique-moivre.yaml` · `forme-trigonometrique-moivre` · `taxonomy` · actuel : nombres-complexes · ancien thème « nombres-complexes » sans correspondance dans la nouvelle taxonomie
- `formulas/euler-formule.yaml` · `euler-formule` · `taxonomy` · actuel : nombres-complexes · ancien thème « nombres-complexes » sans correspondance dans la nouvelle taxonomie
- `formulas/racines-nieme-unite.yaml` · `racines-nieme-unite` · `taxonomy` · actuel : nombres-complexes · ancien thème « nombres-complexes » sans correspondance dans la nouvelle taxonomie
- `formulas/derivee-inverse.yaml` · `derivee-inverse` · `taxonomy` · actuel : (absent) · formule non listée dans aucun thème ancien
- `formulas/ppcm.yaml` · `ppcm` · `taxonomy` · actuel : (absent) · formule non listée dans aucun thème ancien
- `exercises/euler-identite-02.yaml` · `euler-identite-02` · `taxonomy` · actuel : euler-formule · impossible de déduire un thème unique depuis les formules liées
- `exercises/euler-module-03.yaml` · `euler-module-03` · `taxonomy` · actuel : euler-formule · impossible de déduire un thème unique depuis les formules liées
- `exercises/euler-partie-reelle-01.yaml` · `euler-partie-reelle-01` · `taxonomy` · actuel : euler-formule · impossible de déduire un thème unique depuis les formules liées
- `exercises/euler-produit-04.yaml` · `euler-produit-04` · `taxonomy` · actuel : euler-formule · impossible de déduire un thème unique depuis les formules liées
- `exercises/exponentielle-loi-calcul-01.yaml` · `exponentielle-loi-calcul-01` · `taxonomy` · actuel : loi-uniforme-exponentielle,exponentielle-proprietes · les formules liées renvoient à plusieurs thèmes → ambigu
- `exercises/loi-binomiale-calcul-01.yaml` · `loi-binomiale-calcul-01` · `taxonomy` · actuel : loi-binomiale,coefficient-binomial · les formules liées renvoient à plusieurs thèmes → ambigu
- `exercises/loi-cosinus-pythagore-02.yaml` · `loi-cosinus-pythagore-02` · `taxonomy` · actuel : loi-des-cosinus,pythagore · les formules liées renvoient à plusieurs thèmes → ambigu
- `exercises/module-calcul-01.yaml` · `module-calcul-01` · `taxonomy` · actuel : module-complexe · impossible de déduire un thème unique depuis les formules liées
- `exercises/module-inverse-02.yaml` · `module-inverse-02` · `taxonomy` · actuel : module-complexe · impossible de déduire un thème unique depuis les formules liées
- `exercises/moivre-argument-02.yaml` · `moivre-argument-02` · `taxonomy` · actuel : forme-trigonometrique-moivre · impossible de déduire un thème unique depuis les formules liées
- `exercises/moivre-puissance-01.yaml` · `moivre-puissance-01` · `taxonomy` · actuel : forme-trigonometrique-moivre · impossible de déduire un thème unique depuis les formules liées
- `exercises/pgcd-calcul-01.yaml` · `pgcd-calcul-01` · `taxonomy` · actuel : pgcd-euclide,division-euclidienne · les formules liées renvoient à plusieurs thèmes → ambigu
- `exercises/polaire-argument-02.yaml` · `polaire-argument-02` · `taxonomy` · actuel : forme-polaire-conversion · impossible de déduire un thème unique depuis les formules liées
- `exercises/polaire-module-01.yaml` · `polaire-module-01` · `taxonomy` · actuel : forme-polaire-conversion · impossible de déduire un thème unique depuis les formules liées
- `exercises/ppcm-calcul-01.yaml` · `ppcm-calcul-01` · `taxonomy` · actuel : ppcm · impossible de déduire un thème unique depuis les formules liées
- `exercises/ppcm-fraction-02.yaml` · `ppcm-fraction-02` · `taxonomy` · actuel : ppcm · impossible de déduire un thème unique depuis les formules liées
- `exercises/produit-complexes-imag-01.yaml` · `produit-complexes-imag-01` · `taxonomy` · actuel : produit-quotient-complexes · impossible de déduire un thème unique depuis les formules liées
- `exercises/produit-complexes-quotient-02.yaml` · `produit-complexes-quotient-02` · `taxonomy` · actuel : produit-quotient-complexes · impossible de déduire un thème unique depuis les formules liées
- `exercises/racines-unite-partie-reelle-01.yaml` · `racines-unite-partie-reelle-01` · `taxonomy` · actuel : racines-nieme-unite · impossible de déduire un thème unique depuis les formules liées
- `exercises/racines-unite-quatre-02.yaml` · `racines-unite-quatre-02` · `taxonomy` · actuel : racines-nieme-unite · impossible de déduire un thème unique depuis les formules liées
- `exercises/somme-entiers-poignees-02.yaml` · `somme-entiers-poignees-02` · `taxonomy` · actuel : somme-premiers-entiers,coefficient-binomial · les formules liées renvoient à plusieurs thèmes → ambigu
- `exercises/taylor-approximation-01.yaml` · `taylor-approximation-01` · `taxonomy` · actuel : taylor,exponentielle-proprietes · les formules liées renvoient à plusieurs thèmes → ambigu
- `exercises/trigo-sinus-01.yaml` · `trigo-sinus-01` · `taxonomy` · actuel : identite-trigonometrique,pythagore · les formules liées renvoient à plusieurs thèmes → ambigu
- `formules (global)` · `(toutes)` · `kind` · actuel : (absent) · aucun champ kind dans le contenu actuel ; non deviné (par-coeur / a-retrouver). À renseigner manuellement après migration.
- `exercices (global)` · `(tous)` · `kind` · actuel : (déjà présent) · kind déjà présent (numeric/qcm/open), conservé.

## Suivi

- Relire docs/features/MIGRATION-REPORT.md et compléter les champs manquants.
- Appliquer `node scripts/migrate-taxonomy.mjs --write` pour écrire les fichiers.
- Puis exécuter `npm run check:content` pour valider les slugs de taxonomie.
- Le champ `kind` (par-coeur / a-retrouver) n'est pas déductible et reste à renseigner manuellement.
