# Couverture du formulaire PDF (SAMAS 2026-2027)

Le PDF compte 28 sections et environ 190 formules numérotées. Ce document dit, section par section, ce qui était **déjà couvert** par les lots 1 à 3 et ce que le **lot 4** ajoute.

**Résultat** : 22 sections sur 28 avaient déjà au moins une formule ; le lot 4 ajoute **51 nouvelles formules** (et 3 patches de variantes) pour que **toutes les formules du PDF figurent désormais sur le site**.

| § | Section du PDF | Déjà couvert (lots 1 à 3) | Ajouté au lot 4 |
|---|---|---|---|
| 1 | Périmètres, aires, volumes | perimetre-rectangle, perimetre-polygone, perimetre-cercle, aire-rectangle, aire-triangle, aire-parallelogramme, aire-trapeze, aire-losange, aire-disque, volume-pave, volume-cylindre, volume-cone-pyramide, volume-sphere | aires-solides, volume-prisme, volume-tetraedre |
| 2 | Fractions | operations-fractions, fractions-equivalentes | — |
| 3 | Identités remarquables, binôme | identites-remarquables, binome-newton | identites-cubes |
| 4 | Puissances | regles-puissances | puissances-fractionnaires |
| 5 | Racines carrées | racine-carree-regles | valeur-absolue-racine-carree |
| 6 | Suites | suite-arithmetique, suite-geometrique, serie-geometrique, limite-suite-geometrique, somme-premiers-entiers | variantes ajoutées (relation entre deux termes, somme avec nombre de termes) par patch |
| 7 | Géométrie analytique du plan | milieu-segment, distance-plan, equation-droite-cartesienne, colinearite-vecteurs, produit-scalaire, equation-cercle, distance-point-droite, fonction-affine, determinant-inverse-2x2 | vecteur-coordonnees-norme, equations-droite-plan, droites-paralleles-perpendiculaires, aire-triangle-coordonnees |
| 8 | Triangle rectangle | pythagore, trigonometrie-triangle-rectangle | — |
| 9 | Triangle quelconque | loi-des-cosinus, loi-des-sinus, aire-triangle, aire-triangle-sinus, formule-heron | centre-gravite-triangle, aire-triangle-coordonnees |
| 10 | Trigonométrie plane | identite-trigonometrique, formules-addition-trigo, formules-duplication (dont Carnot) | relations-tangente-cotangente, formules-addition-tangente, formules-angle-moitie, formules-triplication, formules-simpson |
| 11 | Premier degré | equation-premier-degre, fonction-affine | signe-binome-trinome |
| 12 | Deuxième degré | discriminant-trinome, viete-somme-produit, forme-canonique-trinome | discriminant-reduit, factorisation-trinome, signe-binome-trinome |
| 13 | Conditions d'existence | — | conditions-existence |
| 14 | Intersections avec les axes | — | intersections-axes |
| 15 | Parité | — | parite-fonction |
| 16 | Périodicité | — | periodicite-fonction |
| 17 | Limites et asymptotes | limites-usuelles | asymptotes-verticale-horizontale, asymptote-oblique |
| 18 | Continuité | — | continuite-derivabilite-point |
| 19 | Dérivées | nombre-derive, derivees-usuelles, derivees-exp-ln-trigo, derivee-produit-quotient, derivee-composee | derivees-base-a, derivees-trigo-inverses, regle-hopital, continuite-derivabilite-point |
| 20 | Calcul matriciel | determinant-inverse-2x2, produit-matriciel | determinant-3x3-sarrus, inverse-matrice-adjointe, regle-de-cramer |
| 21 | Géométrie dans l'espace | — | produit-scalaire-norme-espace, produit-vectoriel, equations-droite-espace, equations-plan-espace, distance-point-plan, distance-point-droite-espace, distance-deux-droites-gauches |
| 22 | Exponentielles et logarithmes | exponentielle-proprietes, logarithme-proprietes | limites-definissant-e, logarithmes-base-a, derivees-base-a |
| 23 | Probabilités | probabilite-equiprobable, probabilite-reunion, probabilite-conditionnelle, theoreme-de-bayes | evenements-independants |
| 24 | Analyse combinatoire | coefficient-binomial, arrangements-permutations | combinaisons-avec-repetition |
| 25 | Statistiques et lois | esperance-variance-discrete, loi-binomiale, loi-uniforme-exponentielle, integrale-gaussienne | fonction-repartition, lois-continues-densite, regle-trois-sigmas (+ écart type de la loi binomiale par patch) |
| 26 | Nombres complexes | module-complexe, forme-trigonometrique-moivre, euler-formule | forme-polaire-conversion, produit-quotient-complexes |
| 27 | Calcul intégral | primitives-usuelles, integration-par-parties | primitives-complementaires, integration-quasi-immediate |
| 28 | Aires et volumes par intégrales | theoreme-fondamental-analyse | aire-volume-integrales |

## Points d'interprétation

Le texte du PDF a été extrait avec des symboles dégradés (« → » pour « − », « ↘ » pour « ≥ », etc.). Chaque formule a été **reconstruite et vérifiée mathématiquement**, pas recopiée. Quelques cas à connaître :

- §27 (142) : le PDF semble écrire ∫ 1/sin²x dx = cotan x + k. La primitive correcte est **−cotan x** ; c'est ce qui est écrit dans `primitives-complementaires`.
- §10 (56) : « tan²x = (1 − cos x)/(1 + cos x) » est en réalité **tan²(x/2)** (le « /2 » a été perdu à l'extraction) : voir `formules-angle-moitie`.
- §10 (55) : les formules de Carnot sont cos²x = ½(1 + cos 2x) et sin²x = ½(1 − cos 2x) : variante de `formules-duplication`.
- §19 (87) : le critère de dérivabilité par limites de f' est présenté dans `continuite-derivabilite-point` avec la formulation standard (nombres dérivés à gauche et à droite).
- §21 (101) : la notation « ω » du PDF pour un plan est remplacée par 𝒫 dans le site (π reste réservé au nombre).

Ouvre le PDF et compare visuellement les sections 10, 19, 21 et 27 si un doute subsiste.

## Ce qui n'est pas dans le PDF mais que le site propose

Les lots 1 à 3 contiennent environ 100 formules hors PDF : primaire et collège (commutativité, fractions, aires, Thalès…), lycée (loi binomiale, Bayes, Taylor, Fermat à venir…), théorie des nombres (PGCD, Bézout, congruences) et analyse avancée. Elles sont rangées dans les thèmes `calcul-de-base`, `geometrie-plane-classique`, `etude-de-fonctions`, `analyse-avancee` et `arithmetique-nombres`.
