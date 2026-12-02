# Groupe 1 — Intégrer les lots 2, 3 et 4 (lot 4 = formules manquantes du formulaire PDF)

Les trois lots s'installent ensemble : le lot 4 (formules du PDF qui manquaient) s'appuie sur les lots 2 et 3. Au total : **107 formules** (97 nouvelles, 10 qui remplacent des brouillons déjà présents chez toi) et **214 exercices**, tout en `status: draft`.

## Ce que j'ai constaté dans ton dépôt

- Le lot 1 est installé (45 formules) ; les lots 2 à 4 n'y sont pas encore.
- Tu as 12 formules brouillon qui ne viennent pas du lot 1 : **10 portent le même identifiant** que des formules du lot 2 (`aire-parallelogramme`, `distributivite`, `double-distributivite`, `equation-premier-degre`, `evolution-pourcentage`, `fractions-equivalentes`, `frequence`, `perimetre-polygone`, `vitesse-moyenne`, `volume-pave`) et 2 n'existent dans aucun lot (`derivee-chaine`, `derivee-inverse`).
- Tes fichiers de documentation portent le suffixe `-2` (`PROMPTS-2.md`, `CONTENT_GUIDE-2.md`) : ne les écrase pas ; les nouveaux prompts sont dans des fichiers à part.

## Ce que tu dois faire toi-même (avant les prompts)

1. `git status` doit être propre. Puis : `git add -A` et `git commit -m "avant import des lots 2 à 4"`.
2. Dézippe `lots-2-3-4-et-organisation.zip` dans un **nouveau dossier `_import/` à la racine du dépôt** (là où se trouve `package.json`), **pas dans `src/`**. Vérifie que `_import/src/content/formulas/` existe.
3. Copie à la main ces fichiers (explorateur de fichiers) :

| De (dans `_import/`) | Vers (dans le dépôt) | Remarque |
|---|---|---|
| `scripts/content-status.mjs` | `scripts/` | **remplace** l'ancienne version |
| `scripts/audit-structure.mjs` | `scripts/` | nouveau (utilisé par le groupe 2) |
| `scripts/compare-import.mjs` | `scripts/` | nouveau |
| `src/i18n/ui/fr.topics.lot2.json`, `fr.topics.lot3.json`, `fr.topics.lot4.json` | `src/i18n/ui/` | temporaires |
| `patches/pdf-variantes.patch` | `patches/` (crée le dossier) | variantes ajoutées à 3 formules du lot 1 |
| `docs/CATALOGUE.md` | `docs/` | **remplace** |
| `docs/COUVERTURE_FORMULAIRE_PDF.md`, `docs/REVIEW_HISTORIQUE_LOTS_2_A_4.md`, `docs/MODELES_ORGANISATION.md` | `docs/` | nouveaux |
| `docs/PROMPTS_LOT4.md` (ce fichier), `docs/PROMPTS_ORGANISATION.md` | `docs/` | nouveaux |

4. Lance `node scripts/compare-import.mjs _import`. Attendu : **97 formules nouvelles, 10 collisions, 214 exercices nouveaux**, aucune collision d'exercice.
5. Lance `node scripts/compare-import.mjs _import --copy-new` : il copie les fichiers **nouveaux** de contenu vers `src/content` (pas les collisions, pas la structure thèmes/parcours/intentions, réservée au groupe 2).
6. `git add -A` et `git commit -m "content: lots 2 à 4 (nouveaux fichiers)"`.
7. Envoie les prompts L4.1 à L4.8 dans Cline, **une nouvelle tâche chacun**. Après L4.2 tu peux supprimer `_import/` (le zip reste ton archive).

## Les prompts

### L4.1 — Mode : Plan — Inventaire des collisions et des doublons
~~~
Contexte : j'ai importé les lots 2 à 4 de formules. Le dossier _import/ contient les fichiers fournis ; src/content contient déjà mes formules. Lance `node scripts/compare-import.mjs _import` et lis _import/docs/CATALOGUE.md. Sans modifier de fichier :
1) Pour chacune des 10 formules en collision (liste du rapport), compare ma version (src/content) et la version importée (_import/src/content) : formule LaTeX, variantes, exemples chiffrés, exactitude mathématique, qualité du texte. Recommande « remplacer par la version importée » ou « garder la mienne », avec une raison d'une ligne.
2) Liste mes exercices (src/content/exercises) dont formulas contient l'une de ces 10 formules et dis s'ils font doublon avec les exercices importés (mêmes énoncés ou mêmes notions).
3) Examine derivee-chaine et derivee-inverse (absentes des lots) : recouvrement avec derivee-composee et avec la variante « inverse » de derivee-produit-quotient. Recommande de les garder (dans quel thème), de les fusionner ou de les supprimer, et liste les fichiers (exercices, related, prerequisites, confusedWith) qui y renvoient.
4) Signale tout autre problème : identifiants presque identiques, topics avec un autre nom, statuts incohérents.
Réponds par un tableau, puis par la liste des décisions à valider. Ne modifie rien.
~~~

### L4.2 — Mode : Act — Appliquer les décisions, le patch et les libellés
~~~
Applique les décisions suivantes, que j'ai validées : <colle ici le tableau et les décisions de L4.1>.
1) Collisions : pour chaque formule validée, lance `node scripts/compare-import.mjs _import --replace formulas/<id>.yaml formula-texts/fr/<id>.mdx` (ajoute tous les ids sur la même ligne). Conserve mes exercices, sauf ceux que j'ai désignés comme doublons à supprimer.
2) derivee-chaine et derivee-inverse : applique la décision (garder, fusionner ou supprimer) et mets à jour toutes les références.
3) Applique `git apply patches/pdf-variantes.patch` (il ajoute des variantes à suite-arithmetique, suite-geometrique et loi-binomiale sans changer leur status). Si le patch échoue, ajoute à la main les variantes qu'il décrit.
4) Fusionne chaque src/i18n/ui/fr.topics.lot*.json dans src/i18n/ui/fr.json (clés plates « topic.<slug> », ordre et format conservés), puis supprime ces fichiers.
5) Lance npm run check:content, npm run audit:content (0 erreur ; des avertissements de statut sont normaux tant que rien n'est publié), npm run check et npm run build. Corrige seulement les problèmes mécaniques. Ne change JAMAIS le sens mathématique ni un fait historique : signale-le moi.
6) Dans docs/ROADMAP.md (Phase 4), ajoute « - [x] Lots 2 à 4 intégrés (draft) » sans toucher aux autres cases.
Résume en 10 lignes : comptes avant et après, fichiers remplacés, problèmes rencontrés.
~~~

### L4.3 — Mode : Plan — Relecture critique d'un groupe (à répéter, une tâche par groupe)
Utilise de préférence un autre modèle que pour L4.2. Remplace `LOT` par un groupe de la liste ci-dessous.
~~~
Lis les fichiers de ces formules : LOT = <ids du groupe> (src/content/formulas/<id>.yaml, src/content/formula-texts/fr/<id>.mdx, et les exercices dont formulas contient l'id, avec leurs textes dans src/content/exercise-texts/fr/). Ne modifie rien.
Pour chaque formule : 1) refais tous les calculs des exemples et de chaque réponse d'exercice (écris le calcul) ; 2) vérifie l'exactitude de la formule, des variantes et des conditions de validité ; 3) classe chaque affirmation historique en « sûre », « à vérifier » ou « à retirer » ; 4) vérifie la cohérence du niveau, de la difficulté et des prérequis ; 5) pour les QCM : une seule bonne réponse, distracteurs plausibles ; 6) relève les fautes de français et les phrases trop difficiles pour le niveau.
Réponds par un tableau : Id | Fichier | Problème | Gravité (bloquant ou mineur) | Correction exacte proposée. Écris « RAS » si une formule n'a aucun problème.
~~~
Vérifie toi-même les points « à vérifier » avec `docs/REVIEW_HISTORIQUE_LOTS_2_A_4.md` (coche au fur et à mesure) et compare visuellement les sections 10, 19, 21 et 27 du PDF avec `docs/COUVERTURE_FORMULAIRE_PDF.md` (la liste des points d'interprétation y est donnée).

**Groupes du lot 2**
- **arithmétique de base** : associativite, relation-addition-soustraction, distributivite, fractions-equivalentes, operations-fractions, produit-en-croix, evolution-pourcentage, notation-scientifique, vitesse-moyenne
- **géométrie plane et solides** : perimetre-polygone, aire-parallelogramme, volume-pave, aire-trapeze, aire-losange, somme-angles-triangle, somme-angles-polygone, volume-cone-pyramide, volume-sphere
- **algèbre et statistiques** : frequence, racine-carree-regles, equation-premier-degre, double-distributivite

**Groupes du lot 3**
- **trigonométrie** : conversion-radians-degres, angles-remarquables, loi-des-sinus, formules-addition-trigo, formules-duplication
- **géométrie analytique** : milieu-segment, equation-cercle, equation-droite-cartesienne, colinearite-vecteurs, produit-scalaire, distance-point-droite, aire-triangle-sinus, formule-heron, longueur-arc-aire-secteur
- **probabilités et statistiques** : probabilite-reunion, esperance-variance-discrete, loi-uniforme-exponentielle, intervalle-fluctuation
- **dénombrement et arithmétique** : arrangements-permutations, inclusion-exclusion, somme-carres, pgcd-euclide, identite-bezout, congruences
- **nombres complexes** : module-complexe, forme-trigonometrique-moivre, racines-nieme-unite
- **analyse** : derivee-composee, derivees-exp-ln-trigo, limites-usuelles, limite-suite-geometrique, primitives-usuelles, valeur-moyenne, equation-differentielle-ordre-1

**Groupes du lot 4 (formules du PDF)**
- **solides et aires** : aires-solides, volume-prisme, volume-tetraedre
- **algèbre et second degré** : identites-cubes, puissances-fractionnaires, valeur-absolue-racine-carree, factorisation-trinome, discriminant-reduit, signe-binome-trinome, conditions-existence
- **fonctions, limites et continuité** : intersections-axes, parite-fonction, periodicite-fonction, asymptotes-verticale-horizontale, asymptote-oblique, continuite-derivabilite-point, regle-hopital, limites-definissant-e
- **dérivées, logarithmes et intégrales** : derivees-base-a, derivees-trigo-inverses, logarithmes-base-a, primitives-complementaires, integration-quasi-immediate, aire-volume-integrales
- **trigonométrie avancée** : relations-tangente-cotangente, formules-addition-tangente, formules-angle-moitie, formules-triplication, formules-simpson
- **matrices et systèmes** : determinant-3x3-sarrus, regle-de-cramer, inverse-matrice-adjointe
- **géométrie analytique du plan** : vecteur-coordonnees-norme, equations-droite-plan, droites-paralleles-perpendiculaires, aire-triangle-coordonnees, centre-gravite-triangle
- **géométrie dans l'espace** : produit-vectoriel, produit-scalaire-norme-espace, equations-droite-espace, equations-plan-espace, distance-point-plan, distance-point-droite-espace, distance-deux-droites-gauches
- **probabilités, statistiques et dénombrement** : evenements-independants, combinaisons-avec-repetition, fonction-repartition, lois-continues-densite, regle-trois-sigmas
- **nombres complexes** : forme-polaire-conversion, produit-quotient-complexes

### L4.4 — Mode : Act — Appliquer les corrections de la relecture
~~~
Applique uniquement les corrections suivantes (je les ai validées, ignore tout le reste) : <colle ici les lignes retenues du tableau de L4.3>.
Fais le changement minimal dans chaque fichier, sans reformuler le reste. Puis npm run check:content et npm run audit:content, et corrige les erreurs mécaniques. Liste ce que tu as modifié, fichier par fichier.
~~~

### L4.5 — Mode : Act — Publier un lot (3 prompts, dans l'ordre : lot 2, lot 3, lot 4)
`content:status` publie aussi les exercices liés (même quand un exercice relie deux lots). Envoie chaque prompt seulement quand la relecture du lot est terminée.

**Lot 2**
~~~
Je valide la publication du lot 2. Exécute `npm run content:status -- published aire-losange aire-parallelogramme aire-trapeze associativite distributivite double-distributivite equation-premier-degre evolution-pourcentage fractions-equivalentes frequence notation-scientifique operations-fractions perimetre-polygone produit-en-croix racine-carree-regles relation-addition-soustraction somme-angles-polygone somme-angles-triangle vitesse-moyenne volume-cone-pyramide volume-pave volume-sphere --dry` et montre le résultat, puis la même commande sans --dry. Lance ensuite npm run check:content et npm run audit:content (0 erreur et 0 avertissement attendus), puis npm run check et npm run build. Donne-moi 5 URLs du lot à ouvrir dans npm run dev. Ne modifie rien d'autre.
~~~
**Lot 3**
~~~
Je valide la publication du lot 3. Exécute `npm run content:status -- published aire-triangle-sinus angles-remarquables arrangements-permutations colinearite-vecteurs congruences conversion-radians-degres derivee-composee derivees-exp-ln-trigo distance-point-droite equation-cercle equation-differentielle-ordre-1 equation-droite-cartesienne esperance-variance-discrete forme-trigonometrique-moivre formule-heron formules-addition-trigo formules-duplication identite-bezout inclusion-exclusion intervalle-fluctuation limite-suite-geometrique limites-usuelles loi-des-sinus loi-uniforme-exponentielle longueur-arc-aire-secteur milieu-segment module-complexe pgcd-euclide primitives-usuelles probabilite-reunion produit-scalaire racines-nieme-unite somme-carres valeur-moyenne --dry` et montre le résultat, puis la même commande sans --dry. Lance ensuite npm run check:content et npm run audit:content (0 erreur et 0 avertissement attendus), puis npm run check et npm run build. Donne-moi 5 URLs du lot à ouvrir dans npm run dev. Ne modifie rien d'autre.
~~~
**Lot 4**
~~~
Je valide la publication du lot 4. Exécute `npm run content:status -- published aire-triangle-coordonnees aire-volume-integrales aires-solides asymptote-oblique asymptotes-verticale-horizontale centre-gravite-triangle combinaisons-avec-repetition conditions-existence continuite-derivabilite-point derivees-base-a derivees-trigo-inverses determinant-3x3-sarrus discriminant-reduit distance-deux-droites-gauches distance-point-droite-espace distance-point-plan droites-paralleles-perpendiculaires equations-droite-espace equations-droite-plan equations-plan-espace evenements-independants factorisation-trinome fonction-repartition forme-polaire-conversion formules-addition-tangente formules-angle-moitie formules-simpson formules-triplication identites-cubes integration-quasi-immediate intersections-axes inverse-matrice-adjointe limites-definissant-e logarithmes-base-a lois-continues-densite parite-fonction periodicite-fonction primitives-complementaires produit-quotient-complexes produit-scalaire-norme-espace produit-vectoriel puissances-fractionnaires regle-de-cramer regle-hopital regle-trois-sigmas relations-tangente-cotangente signe-binome-trinome valeur-absolue-racine-carree vecteur-coordonnees-norme volume-prisme volume-tetraedre --dry` et montre le résultat, puis la même commande sans --dry. Lance ensuite npm run check:content et npm run audit:content (0 erreur et 0 avertissement attendus), puis npm run check et npm run build. Donne-moi 5 URLs du lot à ouvrir dans npm run dev. Ne modifie rien d'autre.
~~~

### L4.6 — Mode : Act — Vérifier le site avec 150 formules
~~~
Le contenu publié passe de 45 à 152 formules (et à plus de 300 exercices). Relis docs/ARCHITECTURE.md (budgets de performance), src/lib/content.ts, src/lib/filters.ts, src/lib/search.ts et les pages src/pages/fr/formules/index.astro, src/pages/fr/formules/[slug].astro, src/pages/fr/exercices et src/pages/fr/reviser. Vérifie, sans changer le comportement : 1) le catalogue (compteurs par niveau et domaine, filtres, tri, état dans l'URL) ; 2) la recherche (taille de l'index, temps de réponse, accents, synonymes des alias) ; 3) la page d'une formule avec 8 variantes (formules-simpson) et une formule à graphique (taylor, integrale-gaussienne) ; 4) les exercices (filtres, « exercice suivant ») et les fiches de révision ; 5) le temps de build et le poids des pages face aux budgets. Corrige ce qui dépasse un budget, ajoute les tests manquants, puis npm run check et npm run build. Résume avec les chiffres avant et après.
~~~

### L4.7 — Mode : Plan — Revue des liens entre formules
~~~
Sans modifier de fichier, analyse les champs prerequisites, related et confusedWith de toutes les formules : 1) liens à sens unique qui devraient être réciproques (liste, avec ma recommandation) ; 2) formules sans aucun lien sortant ; 3) chaînes de prérequis de plus de 4 niveaux ; 4) paires « à ne pas confondre » manquantes (par exemple pgcd et ppcm, produit scalaire et produit vectoriel, loi des sinus et des cosinus). Réponds par une liste priorisée de 20 corrections maximum, puis attends ma validation.
~~~

### L4.8 — Mode : Act — Appliquer les corrections de liens
~~~
Applique uniquement les corrections de liens suivantes (validées) : <colle ici la liste retenue de L4.7>. Modifie seulement les champs prerequisites, related et confusedWith des fichiers src/content/formulas/<id>.yaml, sans changer les status. Puis npm run check:content et npm run audit:content (le script vérifie aussi que le niveau d'un prérequis ne dépasse pas celui de la formule). Résume les fichiers modifiés.
~~~

## Listes d'identifiants

**Lot 2** (22 formules) : aire-losange, aire-parallelogramme, aire-trapeze, associativite, distributivite, double-distributivite, equation-premier-degre, evolution-pourcentage, fractions-equivalentes, frequence, notation-scientifique, operations-fractions, perimetre-polygone, produit-en-croix, racine-carree-regles, relation-addition-soustraction, somme-angles-polygone, somme-angles-triangle, vitesse-moyenne, volume-cone-pyramide, volume-pave, volume-sphere

**Lot 3** (34 formules) : aire-triangle-sinus, angles-remarquables, arrangements-permutations, colinearite-vecteurs, congruences, conversion-radians-degres, derivee-composee, derivees-exp-ln-trigo, distance-point-droite, equation-cercle, equation-differentielle-ordre-1, equation-droite-cartesienne, esperance-variance-discrete, forme-trigonometrique-moivre, formule-heron, formules-addition-trigo, formules-duplication, identite-bezout, inclusion-exclusion, intervalle-fluctuation, limite-suite-geometrique, limites-usuelles, loi-des-sinus, loi-uniforme-exponentielle, longueur-arc-aire-secteur, milieu-segment, module-complexe, pgcd-euclide, primitives-usuelles, probabilite-reunion, produit-scalaire, racines-nieme-unite, somme-carres, valeur-moyenne

**Lot 4** (51 formules) : aire-triangle-coordonnees, aire-volume-integrales, aires-solides, asymptote-oblique, asymptotes-verticale-horizontale, centre-gravite-triangle, combinaisons-avec-repetition, conditions-existence, continuite-derivabilite-point, derivees-base-a, derivees-trigo-inverses, determinant-3x3-sarrus, discriminant-reduit, distance-deux-droites-gauches, distance-point-droite-espace, distance-point-plan, droites-paralleles-perpendiculaires, equations-droite-espace, equations-droite-plan, equations-plan-espace, evenements-independants, factorisation-trinome, fonction-repartition, forme-polaire-conversion, formules-addition-tangente, formules-angle-moitie, formules-simpson, formules-triplication, identites-cubes, integration-quasi-immediate, intersections-axes, inverse-matrice-adjointe, limites-definissant-e, logarithmes-base-a, lois-continues-densite, parite-fonction, periodicite-fonction, primitives-complementaires, produit-quotient-complexes, produit-scalaire-norme-espace, produit-vectoriel, puissances-fractionnaires, regle-de-cramer, regle-hopital, regle-trois-sigmas, relations-tangente-cotangente, signe-binome-trinome, valeur-absolue-racine-carree, vecteur-coordonnees-norme, volume-prisme, volume-tetraedre
