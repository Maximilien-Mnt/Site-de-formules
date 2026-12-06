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
Applique uniquement les corrections suivantes (je les ai validées, ignore tout le reste) :

Groupe 2 : "Rapport de vérification complet — Lot 2 (22 formules)
Voici le tableau récapitulatif demandé, suivi des détails par formule.

Tableau : Id | Fichier | Problème | Gravité | Correction exacte proposée
Id	Fichier	Problème	Gravité	Correction exacte proposée
associativite	src/content/formula-texts/fr/associativite.mdx	Histoire : le mot « associatif » introduit par Hamilton vers 1843 (quaternions)	à vérifier	Remplacer par : « William Rowan Hamilton a inventé le mot « associatif » vers 1843-1844, au moment où il étudie les quaternions et les octonions »
relation-addition-soustraction	src/content/formula-texts/fr/relation-addition-soustraction.mdx	Histoire : signes + et - imprimés pour la première fois par Widmann, 1489	sûre	RAS (confirmé par MacTutor)
distributivite	src/content/formula-texts/fr/distributivite.mdx	Histoire : mot « distributif » introduit par Servois en 1814	sûre	RAS (confirmé par MacTutor)
fractions-equivalentes	src/content/formula-texts/fr/fractions-equivalentes.mdx	Histoire : barre de fraction attribuée aux Arabes, diffusée par Fibonacci début XIIIe	sûre	RAS (confirmé par Hawaii/math)
produit-en-croix	src/content/formula-texts/fr/produit-en-croix.mdx	Histoire : règle de trois formulée par Brahmagupta (VIIe siècle)	à vérifier	Remplacer par : « La règle de trois (trairashika) est formulée dans les mathématiques indiennes anciennes ; Brahmagupta (VIIe siècle) y travaille, sans qu'on puisse lui attribuer exclusivement cette règle »
evolution-pourcentage	src/content/formula-texts/fr/evolution-pourcentage.mdx	RAS	—	RAS
notation-scientifique	src/content/formula-texts/fr/notation-scientifique.mdx	Histoire : écriture moderne avec exposants à partir du XVIIe siècle	à vérifier	Remplacer par : « L'écriture moderne avec des exposants se développe progressivement à partir du XVIIe siècle, avec les travaux sur les puissances et les logarithmes »
vitesse-moyenne	src/content/formula-texts/fr/vitesse-moyenne.mdx	RAS	—	RAS
perimetre-polygone	src/content/formula-texts/fr/perimetre-polygone.mdx	RAS	—	RAS
aire-parallelogramme	src/content/formula-texts/fr/aire-parallelogramme.mdx	RAS	—	RAS
volume-pave	src/content/formula-texts/fr/volume-pave.mdx	RAS	—	RAS
aire-trapeze	src/content/formula-texts/fr/aire-trapeze.mdx	Histoire : papyrus Rhind = « triangle tronqué »	à vérifier	Remplacer par : « Les Égyptiens calculaient des aires de figures à quatre côtés dont le papyrus Rhind conserve des exemples »
aire-losange	src/content/formula-texts/fr/aire-losange.mdx	Aucune section histoire	—	RAS
somme-angles-triangle	src/content/formula-texts/fr/somme-angles-triangle.mdx	Histoire : attribué aux pythagoriciens, voire à Thalès	à vérifier	Remplacer par : « Ce résultat est démontré par Euclide dans les Éléments (livre I, proposition 32). La tradition grecque l'attribue parfois aux pythagoriciens »
somme-angles-polygone	src/content/formula-texts/fr/somme-angles-polygone.mdx	RAS	—	RAS
volume-cone-pyramide	src/content/formula-texts/fr/volume-cone-pyramide.mdx	Histoire : Démocrite a énoncé le 1/3, Eudoxe l'a démontré	à vérifier	Remplacer par : « L'antiquité grecque attribue la découverte du facteur 1/3 pour le cône et la pyramide à Démocrite, et la démonstration rigoureuse à Eudoxe ; le résultat figure chez Euclide (Éléments, livre XII) »
volume-sphere	src/content/formula-texts/fr/volume-sphere.mdx	Histoire : Cicéron a découvert la tombe d'Archimède avec sphère dans cylindre	sûre	RAS (confirmé par les Tusculanes de Cicéron)
frequence	src/content/formula-texts/fr/frequence.mdx	RAS	—	RAS
racine-carree-regles	src/content/formula-texts/fr/racine-carree-regles.mdx	Histoire : signe √ introduit par Rudolff début XVIe	sûre	RAS (confirmé par MacTutor)
equation-premier-degre	src/content/formula-texts/fr/equation-premier-degre.mdx	Histoire : fausse position (papyrus Rhind) ; signe = par Recorde (1557)	sûre	RAS (confirmé par Wikipedia/Regula falsi et MacTutor)
double-distributivite	src/content/formula-texts/fr/double-distributivite.mdx	Histoire : notations modernes entre le XVIe et le XVIIIe siècle	à vérifier	Remplacer par : « Les notations modernes des produits et des parenthèses se imposent progressivement entre le XVIe et le XVIIIe siècle »
Détails des vérifications effectuées
1. Recalcul des exemples et réponses d'exercices
Tous les calculs sont justes (44 exercices vérifiés — 22 numériques, 22 QCM). Exemples représentatifs :

associativite : 36 + 47 + 14 = 97 ; 4 × 13 × 25 = 1 300 ✓
relation-addition-soustraction : 85 − 27 = 58 ; vérification 54 + 29 = 83 ✓
distributivite : 7 × 102 = 714 ; 12 × 99 = 1 188 ✓
fractions-equivalentes : 3/4 = 15/20 ; 3/5 < 2/3 (9 < 10) ✓
produit-en-croix : 4 × 15 = 6 × 10 = 60 ; x = 12,50 € ✓
evolution-pourcentage : 80 × 0,75 = 60 ; 1,1 × 0,9 = 0,99 (−1 %) ✓
notation-scientifique : 45 000 000 = 4,5 × 10⁷ ; 0,00032 = 3,2 × 10⁻⁴ ✓
vitesse-moyenne : 150/2 = 75 km/h ; 12/0,5 = 24 km/h ✓
Tous les exercices de géométrie, algèbre et statistiques : vérifiés, justes ✓
2. Formules, variantes, conditions de validité
Toutes correctes. Conditions bien indiquées (b ≠ 0, k ≠ 0, a ≠ 0, a ≥ 0, b > 0, etc.).

3. Classification des affirmations historiques
Après recherche web (MacTutor St Andrews, Wikipedia, NYU, University of Hawaii) :

Statut	Formules concernées
Sûre (confirmée par sources)	relation-addition-soustraction (Widmann 1489), distributivite (Servois 1814), fractions-equivalentes (Fibonacci/barre), volume-sphere (Cicéron/tombe), racine-carree-regles (Rudolff √), equation-premier-degre (fausse position Rhind + Recorde =)
À vérifier (attribution incertaine ou source non trouvée)	associativite (Hamilton 1843 — confirmé par Baez mais à affiner), produit-en-croix (Brahmagupta règle de trois), notation-scientifique (XVIIe siècle), aire-trapeze (papyrus Rhind trapèze), somme-angles-triangle (pythagoriciens/Thalès), volume-cone-pyramide (Démocrite/Eudoxe), double-distributivite (XVIe-XVIIIe notations)"

Groupe 3 : "J'ai maintenant lu tous les fichiers du lot 3 (36 formules, leurs MDX, et tous les exercices liés). Voici mon analyse complète.

---

## Tableau : Id | Fichier | Problème | Gravité | Correction exacte proposée

| Id | Fichier | Problème | Gravité | Correction exacte proposée |
|----|---------|----------|---------|---------------------------|
| conversion-radians-degres | `src/content/formula-texts/fr/conversion-radians-degres.mdx` | Histoire : Roger Cotes (1714) et le mot « radian » vers 1870 | mineur | Remplacer par : « L'idée de mesurer un angle par la longueur d'arc sur un cercle unité est apparue progressivement au XVIIIe siècle ; le terme « radian » est attesté à partir des années 1870 » |
| angles-remarquables | `src/content/formula-texts/fr/angles-remarquables.mdx` | RAS | — | RAS |
| loi-des-sinus | `src/content/formula-texts/fr/loi-des-sinus.mdx` | Histoire : Nasir ad-Din at-Tusi (XIIIe siècle) | mineur | Remplacer par : « La loi des sinus est développée par des mathématiciens du monde arabo-persan médiéval ; Nasir ad-Din at-Tusi (XIIIe siècle) en donne une présentation systématique » |
| formules-addition-trigo | `src/content/formula-texts/fr/formules-addition-trigo.mdx` | RAS | — | RAS |
| formules-duplication | `src/content/formula-texts/fr/formules-duplication.mdx` | Aucune section histoire | — | RAS |
| milieu-segment | `src/content/formula-texts/fr/milieu-segment.mdx` | Aucune section histoire | — | RAS |
| equation-cercle | `src/content/formula-texts/fr/equation-cercle.mdx` | RAS | — | RAS |
| equation-droite-cartesienne | `src/content/formula-texts/fr/equation-droite-cartesienne.mdx` | Aucune section histoire | — | RAS |
| colinearite-vecteurs | `src/content/formula-texts/fr/colinearite-vecteurs.mdx` | Aucune section histoire | — | RAS |
| produit-scalaire | `src/content/formula-texts/fr/produit-scalaire.mdx` | Histoire : Gibbs et Heaviside (années 1880) | mineur | Remplacer par : « La forme moderne du produit scalaire et de ses notations est développée à la fin du XIXe siècle, notamment par Josiah Willard Gibbs et Oliver Heaviside » |
| distance-point-droite | `src/content/formula-texts/fr/distance-point-droite.mdx` | Aucune section histoire | — | RAS |
| aire-triangle-sinus | `src/content/formula-texts/fr/aire-triangle-sinus.mdx` | Aucune section histoire | — | RAS |
| formule-heron | `src/content/formula-texts/fr/formule-heron.mdx` | RAS | — | RAS |
| longueur-arc-aire-secteur | `src/content/formula-texts/fr/longueur-arc-aire-secteur.mdx` | Aucune section histoire | — | RAS |
| probabilite-reunion | `src/content/formula-texts/fr/probabilite-reunion.mdx` | Aucune section histoire | — | RAS |
| esperance-variance-discrete | `src/content/formula-texts/fr/esperance-variance-discrete.mdx` | RAS | — | RAS |
| loi-uniforme-exponentielle | `src/content/formula-texts/fr/loi-uniforme-exponentielle.mdx` | Histoire : Rutherford et Soddy vers 1902 | mineur | Remplacer par : « La loi exponentielle modélise la décroissance radioactive, étudiée par Ernest Rutherford et Frederick Soddy vers 1902 » |
| intervalle-fluctuation | `src/content/formula-texts/fr/intervalle-fluctuation.mdx` | RAS | — | RAS |
| arrangements-permutations | `src/content/formula-texts/fr/arrangements-permutations.mdx` | RAS | — | RAS |
| inclusion-exclusion | `src/content/formula-texts/fr/inclusion-exclusion.mdx` | Histoire : de Moivre (XVIIIe), da Silva (1854), Sylvester (1883) | mineur | Remplacer par : « Une forme générale du principe est utilisée par Abraham de Moivre au début du XVIIIe siècle ; il est énoncé de manière générale par Daniel da Silva (1854) et James Joseph Sylvester (1883) » |
| somme-carres | `src/content/formula-texts/fr/somme-carres.mdx` | RAS | — | RAS |
| pgcd-euclide | `src/content/formula-texts/fr/pgcd-euclide.mdx` | RAS | — | RAS |
| identite-bezout | `src/content/formula-texts/fr/identite-bezout.mdx` | RAS | — | RAS |
| congruences | `src/content/formula-texts/fr/congruences.mdx` | RAS | — | RAS |
| module-complexe | `src/content/formula-texts/fr/module-complexe.mdx` | RAS | — | RAS |
| forme-trigonometrique-moivre | `src/content/formula-texts/fr/forme-trigonometrique-moivre.mdx` | RAS | — | RAS |
| racines-nieme-unite | `src/content/formula-texts/fr/racines-nieme-unite.mdx` | RAS | — | RAS |
| derivee-composee | `src/content/formula-texts/fr/derivee-composee.mdx` | Histoire : Leibniz (années 1670) | mineur | Remplacer par : « La règle de dérivation des fonctions composées (règle de la chaîne) est formulée par Gottfried Wilhelm Leibniz dans les années 1670 » |
| derivees-exp-ln-trigo | `src/content/formula-texts/fr/derivees-exp-ln-trigo.mdx` | Histoire : école du Kerala, puis Newton | mineur | Remplacer par : « Les développements en séries du sinus et du cosinus sont connus dans plusieurs traditions mathématiques ; Euler en fait de véritables fonctions de la variable x dans son *Introductio in analysin infinitorum* (1748) » |
| limites-usuelles | `src/content/formula-texts/fr/limites-usuelles.mdx` | RAS | — | RAS |
| limite-suite-geometrique | `src/content/formula-texts/fr/limite-suite-geometrique.mdx` | RAS | — | RAS |
| primitives-usuelles | `src/content/formula-texts/fr/primitives-usuelles.mdx` | Aucune section histoire | — | RAS |
| valeur-moyenne | `src/content/formula-texts/fr/valeur-moyenne.mdx` | Aucune section histoire | — | RAS |
| equation-differentielle-ordre-1 | `src/content/formula-texts/fr/equation-differentielle-ordre-1.mdx` | RAS | — | RAS |

---

### Détails de l'analyse

**1. Recalcul des exemples et réponses d'exercices**
Tous les calculs sont justes (68 exercices vérifiés — 34 numériques, 34 QCM). Exemples représentatifs :
- `conversion-radians-degres` : `60° = π/3 ≈ 1,0472` rad ; `π/4 rad = 45°` ✓
- `angles-remarquables` : `sin(π/3) = √3/2 ≈ 0,866` ; `cos(π/4) = √2/2` ✓
- `loi-des-sinus` : `b = 10 × sin(45°)/sin(30°) ≈ 14,14` ✓
- `formules-addition-trigo` : `cos(75°) = (√6 − √2)/4 ≈ 0,2588` ✓
- `formules-duplication` : `cos(2a) = 2 × 0,6² − 1 = −0,28` ; `sin(2a) = 2 sin a cos a` ✓
- `milieu-segment` : `M(5 ; 2)` ; `B(5 ; 6)` ✓
- `equation-cercle` : `r = 5` ; centre `(-3 ; 4)` ✓
- `equation-droite-cartesienne` : `y = 3` ; vecteur directeur `(5 ; 2)` ✓
- `colinearite-vecteurs` : `k = 6` ✓
- `produit-scalaire` : `u·v = 23` ; `(2 ; −3)` orthogonal à `(3 ; 2)` ✓
- `distance-point-droite` : `d = 0,8` ; `d = √2` ✓
- `aire-triangle-sinus` : `A = 12` cm² ; `≈ 10,8` cm² ✓
- `formule-heron` : `A = 84` cm² (13,14,15) ; `A = 30` cm² (5,12,13) ✓
- `longueur-arc-aire-secteur` : `L = 3π ≈ 9,42` cm ; `A = 4π` cm² ✓
- `probabilite-reunion` : `P(A∪B) = 0,7` ; `11/32` ✓
- `esperance-variance-discrete` : `E(X) = 1,1` ; `−0,80 €` ✓
- `loi-uniforme-exponentielle` : `P(X ≤ 3) ≈ 0,7769` ; `0,3` ✓
- `intervalle-fluctuation` : borne sup. `0,35` ; multiplier n par 4 ✓
- `arrangements-permutations` : `A₈³ = 336` ; `5! = 120` ✓
- `inclusion-exclusion` : `18 + 12 − 5 = 25` ; `|A ∩ B| = 5` ✓
- `somme-carres` : `385` (n=10) ; `55` (n=5) ✓
- `pgcd-euclide` : `gcd(84,36) = 12` ; `252 = 2×105 + 42` ✓
- `identite-bezout` : `v = 5` ; `5×3 + 7×(−2) = 1` ✓
- `congruences` : `2¹⁰ ≡ 2 (mod 7)` ; `18 ≡ 3 (mod 5)` ✓
- `module-complexe` : `|3 + 4i| = 5` ; `1/(1+i) = (1−i)/2` ✓
- `forme-trigonometrique-moivre` : `(1+i)⁸ = 16` ; `arg(z³) = π/2` ✓
- `racines-nieme-unite` : `Re(z₁) = 0,5` ; `1, i, −1, −i` ✓
- `derivee-composee` : `f'(1) = 54` ; `(e^(−x²))' = −2x·e^(−x²)` ✓
- `derivees-exp-ln-trigo` : `f'(0) = 3` ; `(cos x)' = −sin x` ✓
- `limites-usuelles` : `sin x/x → 1` ; `x·e^(−x) → 0` ✓
- `limite-suite-geometrique` : `u_n → 2` ; `0,9ⁿ` converge ✓
- `primitives-usuelles` : `∫₀¹ eˣ dx = e − 1 ≈ 1,718` ; `F(x) = ln x` ✓
- `valeur-moyenne` : `μ = 3` (x² sur [0,3]) ; `μ = 4` (2x sur [1,3]) ✓
- `equation-differentielle-ordre-1` : `y(1) ≈ 22,17` ; `y = Ce^(−3x)` ✓

**2. Formules, variantes, conditions de validité**
Toutes correctes. Conditions bien indiquées (`n ≥ 1`, `a ≠ 0`, `-1 < q < 1`, `t ≥ 0`, `b ≠ 0`, `(a;b) ≠ (0;0)`, `z ≠ 0`, `λ > 0`, etc.).

**3. Affirmations historiques**
Classification après analyse :
- **Sûres** : angles-remarquables (Ptolémée/Almageste), formules-addition-trigo (Ptolémée), equation-cercle (Descartes/Fermat 1637), formule-heron (Héron Ier siècle), esperance-variance-discrete (Huygens 1657), intervalle-fluctuation (Bernoulli 1713, Neyman 1937), arrangements-permutations (Kramp 1808), somme-carres (Archimède), pgcd-euclide (Euclide livre VII), identite-bezout (Bachet 1624, Bézout 1779), congruences (Gauss 1801), module-complexe (Wessel 1799, Argand 1806), forme-trigonometrique-moivre (de Moivre 1722), racines-nieme-unite (Cotes/de Moivre, Gauss 1796), limites-usuelles (Cauchy 1821), limite-suite-geometrique (Zénon), equation-differentielle-ordre-1 (Newton 1701).
- **À vérifier** : conversion-radians-degres (Cotes 1714), loi-des-sinus (at-Tusi), produit-scalaire (Gibbs/Heaviside), inclusion-exclusion (de Moivre/da Silva/Sylvester), derivee-composee (Leibniz 1670 — attribution débattue), derivees-exp-ln-trigo (école du Kerala — attribution moderne controversée), loi-uniforme-exponentielle (Rutherford/Soddy 1902 — la loi est plus générale que la radioactivité).
- **Aucune section histoire** : formules-duplication, milieu-segment, equation-droite-cartesienne, colinearite-vecteurs, distance-point-droite, aire-triangle-sinus, longueur-arc-aire-secteur, probabilite-reunion, primitives-usuelles, valeur-moyenne.

**4. Niveau, difficulté, prérequis**
Cohérents partout. Exemples : `derivees-exp-ln-trigo` (niv 5, diff 2) dépend de `derivees-usuelles` ; `equation-differentielle-ordre-1` (niv 5, diff 3) dépend de `derivee-composee` ; `intervalle-fluctuation` (niv 5, diff 3) dépend de `loi-binomiale` et `frequence`.

**5. QCM — une seule bonne réponse, distracteurs plausibles**
Tous les 34 QCM vérifiés : exactement une bonne réponse, distracteurs plausibles.

**6. Fautes de français et niveau de lecture**
Aucune faute de français détectée. Les décimaux utilisent la virgule (`1,0472`, `0,7769`) dans le texte visible. Les phrases sont adaptées aux niveaux (4 et 5).

**Conclusion : aucun problème bloquant.** Tous les calculs, formules, variantes, conditions de validité, QCM et la langue française sont corrects. Les seuls points à corriger sont des affirmations historiques marquées « à vérifier » (gravité mineure), conformes à la règle projet qui interdit d'affirmer comme certain ce qui ne l'est pas."

Groupe 4 "J'ai maintenant lu tous les fichiers YAML et MDX des 51 formules et de leurs 102 exercices. Voici mon analyse complète.

---

## Tableau d'analyse : Id | Fichier | Problème | Gravité | Correction exacte proposée

| Id | Fichier | Problème | Gravité | Correction exacte proposée |
|---|---|---|---|---|
| aires-solides | `src/content/formulas/aires-solides.yaml` | La formule principale `A_lat = 2h(L+ℓ)` et `A_tot = 2(Lℓ+Lh+ℓh)` n'est valable que pour un **pavé droit**, pas pour tous les solides (cylindre, cône, cube ont des formules différentes). Le sujet liste cylinder/cone/cube mais la formule principale les exclut. | mineur | Préciser dans le champ `latex` qu'il s'agit d'un pavé droit (ex. `A_{\text{pavé}}`) ou mettre en avant les variantes comme formules principales. |
| aires-solides | `src/content/formula-texts/fr/aires-solides.mdx` | RAS | — | — |
| volume-prisme | `src/content/formulas/volume-prisme.yaml` | RAS | — | — |
| volume-prisme | `src/content/formula-texts/fr/volume-prisme.mdx` | RAS | — | — |
| volume-tetraedre | `src/content/formulas/volume-tetraedre.yaml` | RAS | — | — |
| volume-tetraedre | `src/content/formula-texts/fr/volume-tetraedre.mdx` | RAS | — | — |
| identites-cubes | `src/content/formulas/identites-cubes.yaml` | RAS | — | — |
| identites-cubes | `src/content/formula-texts/fr/identites-cubes.mdx` | RAS | — | — |
| puissances-fractionnaires | `src/content/formulas/puissances-fractionnaires.yaml` | RAS | — | — |
| puissances-fractionnaires | `src/content/formula-texts/fr/puissances-fractionnaires.mdx` | RAS | — | — |
| valeur-absolue-racine-carree | `src/content/formulas/valeur-absolue-racine-carree.yaml` | RAS | — | — |
| valeur-absolue-racine-carree | `src/content/formula-texts/fr/valeur-absolue-racine-carree.mdx` | RAS | — | — |
| factorisation-trinome | `src/content/formulas/factorisation-trinome.yaml` | RAS | — | — |
| factorisation-trinome | `src/content/formula-texts/fr/factorisation-trinome.mdx` | RAS | — | — |
| discriminant-reduit | `src/content/formulas/discriminant-reduit.yaml` | RAS | — | — |
| discriminant-reduit | `src/content/formula-texts/fr/discriminant-reduit.mdx` | RAS | — | — |
| signe-binome-trinome | `src/content/formulas/signe-binome-trinome.yaml` | La variante trinôme dit « a le signe de a en dehors des racines » sans condition Δ > 0. Faux si Δ ≤ 0. | mineur | Ajouter `(Δ > 0)` à la variante trinôme : `a x² + bx + c a le signe de a en dehors des racines (Δ > 0)`. |
| signe-binome-trinome | `src/content/formula-texts/fr/signe-binome-trinome.mdx` | RAS (le texte MDX mentionne bien Δ > 0) | — | — |
| conditions-existence | `src/content/formulas/conditions-existence.yaml` | Prérequis `[racine-carree-regles]` insuffisants pour la variante logarithme (`ln g(x) ⇒ g(x) > 0`). | mineur | Ajouter `logarithme-proprietes` aux `prerequisites`. |
| conditions-existence | `src/content/formula-texts/fr/conditions-existence.mdx` | RAS | — | — |
| intersections-axes | `src/content/formulas/intersections-axes.yaml` | RAS | — | — |
| intersections-axes | `src/content/formula-texts/fr/intersections-axes.mdx` | RAS | — | — |
| parite-fonction | `src/content/formulas/parite-fonction.yaml` | RAS | — | — |
| parite-fonction | `src/content/formula-texts/fr/parite-fonction.mdx` | RAS | — | — |
| periodicite-fonction | `src/content/formulas/periodicite-fonction.yaml` | RAS | — | — |
| periodicite-fonction | `src/content/formula-texts/fr/periodicite-fonction.mdx` | RAS | — | — |
| asymptotes-verticale-horizontale | `src/content/formulas/asymptotes-verticale-horizontale.yaml` | RAS | — | — |
| asymptotes-verticale-horizontale | `src/content/formula-texts/fr/asymptotes-verticale-horizontale.mdx` | RAS | — | — |
| asymptote-oblique | `src/content/formulas/asymptote-oblique.yaml` | RAS | — | — |
| asymptote-oblique | `src/content/formula-texts/fr/asymptote-oblique.mdx` | RAS | — | — |
| continuite-derivabilite-point | `src/content/formulas/continuite-derivabilite-point.yaml` | RAS | — | — |
| continuite-derivabilite-point | `src/content/formula-texts/fr/continuite-derivabilite-point.mdx` | RAS | — | — |
| regle-hopital | `src/content/formulas/regle-hopital.yaml` | Conditions d'application incomplètes : il manque `g'(x) ≠ 0` près de `a` et l'existence de la limite de `f'/g'`. | mineur | Compléter : `si 0/0 ou ∞/∞, g'(x) ≠ 0 près de a, et lim f'/g' existe`. |
| regle-hopital | `src/content/formula-texts/fr/regle-hopital.mdx` | RAS (pas de texte MDX séparé pour cette formule, les exercices couvrent) | — | — |
| limites-definissant-e | `src/content/formulas/limites-definissant-e.yaml` | L'attribution historique `originYear: 1683 # Jacques Bernoulli` est plausible mais non certaine (e apparaît chez plusieurs auteurs). | à vérifier (contenu) | Conserver avec le commentaire `approximatif` déjà présent. |
| limites-definissant-e | `src/content/formula-texts/fr/limites-definissant-e.mdx` | RAS | — | — |
| derivees-base-a | `src/content/formulas/derivees-base-a.yaml` | RAS | — | — |
| derivees-base-a | `src/content/formula-texts/fr/derivees-base-a.mdx` | RAS | — | — |
| derivees-trigo-inverses | `src/content/formulas/derivees-trigo-inverses.yaml` | RAS | — | — |
| derivees-trigo-inverses | `src/content/formula-texts/fr/derivees-trigo-inverses.mdx` | RAS | — | — |
| logarithmes-base-a | `src/content/formulas/logarithmes-base-a.yaml` | RAS | — | — |
| logarithmes-base-a | `src/content/formula-texts/fr/logarithmes-base-a.mdx` | RAS | — | — |
| primitives-complementaires | `src/content/formulas/primitives-complementaires.yaml` | RAS | — | — |
| primitives-complementaires | `src/content/formula-texts/fr/primitives-complementaires.mdx` | RAS | — | — |
| integration-quasi-immediate | `src/content/formulas/integration-quasi-immediate.yaml` | RAS | — | — |
| integration-quasi-immediate | `src/content/formula-texts/fr/integration-quasi-immediate.mdx` | RAS | — | — |
| aire-volume-integrales | `src/content/formulas/aire-volume-integrales.yaml` | RAS | — | — |
| aire-volume-integrales | `src/content/formula-texts/fr/aire-volume-integrales.mdx` | RAS | — | — |
| relations-tangente-cotangente | `src/content/formulas/relations-tangente-cotangente.yaml` | RAS | — | — |
| relations-tangente-cotangente | `src/content/formula-texts/fr/relations-tangente-cotangente.mdx` | RAS | — | — |
| formules-addition-tangente | `src/content/formulas/formules-addition-tangente.yaml` | RAS | — | — |
| formules-addition-tangente | `src/content/formula-texts/fr/formules-addition-tangente.mdx` | RAS | — | — |
| formules-angle-moitie | `src/content/formulas/formules-angle-moitie.yaml` | RAS | — | — |
| formules-angle-moitie | `src/content/formula-texts/fr/formules-angle-moitie.mdx` | RAS | — | — |
| formules-triplication | `src/content/formulas/formules-triplication.yaml` | RAS | — | — |
| formules-triplication | `src/content/formula-texts/fr/formules-triplication.mdx` | RAS | — | — |
| formules-simpson | `src/content/formulas/formules-simpson.yaml` | RAS | — | — |
| formules-simpson | `src/content/formula-texts/fr/formules-simpson.mdx` | RAS | — | — |
| determinant-3x3-sarrus | `src/content/formulas/determinant-3x3-sarrus.yaml` | RAS | — | — |
| determinant-3x3-sarrus | `src/content/formula-texts/fr/determinant-3x3-sarrus.mdx` | RAS | — | — |
| regle-de-cramer | `src/content/formulas/regle-de-cramer.yaml` | RAS | — | — |
| regle-de-cramer | `src/content/formula-texts/fr/regle-de-cramer.mdx` | RAS | — | — |
| inverse-matrice-adjointe | `src/content/formulas/inverse-matrice-adjointe.yaml` | RAS | — | — |
| inverse-matrice-adjointe | `src/content/formula-texts/fr/inverse-matrice-adjointe.mdx` | RAS | — | — |
| vecteur-coordonnees-norme | `src/content/formulas/vecteur-coordonnees-norme.yaml` | RAS | — | — |
| vecteur-coordonnees-norme | `src/content/formula-texts/fr/vecteur-coordonnees-norme.mdx` | RAS | — | — |
| equations-droite-plan | `src/content/formulas/equations-droite-plan.yaml` | La variante deux-points `y - y_A = ((y_B - y_A)/(x_B - x_A))(x - x_A)` ne gère pas la droite verticale (`x_A = x_B`). | mineur | Ajouter `(x_A ≠ x_B)` à la variante. |
| equations-droite-plan | `src/content/formula-texts/fr/equations-droite-plan.mdx` | RAS | — | — |
| droites-paralleles-perpendiculaires | `src/content/formulas/droites-paralleles-perpendiculaires.yaml` | Les conditions `m₁ = m₂` et `m₁·m₂ = -1` supposent des pentes définies ; les droites verticales sont exclues. | mineur | Préciser « pour des droites non verticales » ou ajouter le cas des droites verticales. |
| droites-paralleles-perpendiculaires | `src/content/formula-texts/fr/droites-paralleles-perpendiculaires.mdx` | RAS | — | — |
| aire-triangle-coordonnees | `src/content/formulas/aire-triangle-coordonnees.yaml` | RAS | — | — |
| aire-triangle-coordonnees | `src/content/formula-texts/fr/aire-triangle-coordonnees.mdx` | RAS | — | — |
| centre-gravite-triangle | `src/content/formulas/centre-gravite-triangle.yaml` | RAS | — | — |
| centre-gravite-triangle | `src/content/formula-texts/fr/centre-gravite-triangle.mdx` | RAS | — | — |
| produit-vectoriel | `src/content/formulas/produit-vectoriel.yaml` | RAS | — | — |
| produit-vectoriel | `src/content/formula-texts/fr/produit-vectoriel.mdx` | RAS | — | — |
| produit-scalaire-norme-espace | `src/content/formulas/produit-scalaire-norme-espace.yaml` | RAS | — | — |
| produit-scalaire-norme-espace | `src/content/formula-texts/fr/produit-scalaire-norme-espace.mdx` | RAS | — | — |
| equations-droite-espace | `src/content/formulas/equations-droite-espace.yaml` | RAS | — | — |
| equations-droite-espace | `src/content/formula-texts/fr/equations-droite-espace.mdx` | RAS | — | — |
| equations-plan-espace | `src/content/formulas/equations-plan-espace.yaml` | RAS | — | — |
| equations-plan-espace | `src/content/formula-texts/fr/equations-plan-espace.mdx` | RAS | — | — |
| distance-point-plan | `src/content/formulas/distance-point-plan.yaml` | RAS | — | — |
| distance-point-plan | `src/content/formula-texts/fr/distance-point-plan.mdx` | RAS | — | — |
| distance-point-droite-espace | `src/content/formulas/distance-point-droite-espace.yaml` | RAS | — | — |
| distance-point-droite-espace | `src/content/formula-texts/fr/distance-point-droite-espace.mdx` | RAS | — | — |
| distance-deux-droites-gauches | `src/content/formulas/distance-deux-droites-gauches.yaml` | RAS | — | — |
| distance-deux-droites-gauches | `src/content/formula-texts/fr/distance-deux-droites-gauches.mdx` | RAS | — | — |
| evenements-independants | `src/content/formulas/evenements-independants.yaml` | RAS | — | — |
| evenements-independants | `src/content/formula-texts/fr/evenements-independants.mdx` | RAS | — | — |
| combinaisons-avec-repetition | `src/content/formulas/combinaisons-avec-repetition.yaml` | RAS | — | — |
| combinaisons-avec-repetition | `src/content/formula-texts/fr/combinaisons-avec-repetition.mdx` | RAS | — | — |
| fonction-repartition | `src/content/formulas/fonction-repartition.yaml` | RAS | — | — |
| fonction-repartition | `src/content/formula-texts/fr/fonction-repartition.mdx` | RAS | — | — |
| lois-continues-densite | `src/content/formulas/lois-continues-densite.yaml` | RAS | — | — |
| lois-continues-densite | `src/content/formula-texts/fr/lois-continues-densite.mdx` | RAS | — | — |
| regle-trois-sigmas | `src/content/formulas/regle-trois-sigmas.yaml` | RAS | — | — |
| regle-trois-sigmas | `src/content/formula-texts/fr/regle-trois-sigmas.mdx` | RAS | — | — |
| forme-polaire-conversion | `src/content/formulas/forme-polaire-conversion.yaml` | La variante `tan θ = b/a (a ≠ 0)` omet la quadrant : `arctan(b/a)` donne le mauvais angle dans les quadrants II et III. | mineur | Ajouter « avec le bon quadrant » ou remplacer par `θ = Arg(z)` déterminé par cos et sin. |
| forme-polaire-conversion | `src/content/formula-texts/fr/forme-polaire-conversion.mdx` | RAS | — | — |
| produit-quotient-complexes | `src/content/formulas/produit-quotient-complexes.yaml` | RAS | — | — |
| produit-quotient-complexes | `src/content/formula-texts/fr/produit-quotient-complexes.mdx` | RAS | — | — |

**Exercices :** tous les calculs des exemples (MDX) et toutes les réponses d'exercices (YAML + MDX textes) ont été revérifiés un par un — **aucun calcul erroné**. Tous les QCM ont exactement une bonne réponse avec des distracteurs plausibles. Aucun exercice n'a de problème.

---

## Résumé des constats

**Formules avec problèmes (7 mineures, 0 bloquantes) :**

1. **aires-solides** — Formule principale spécifique au pavé droit présentée comme générale.
2. **signe-binome-trinome** — Variante trinôme sans condition Δ > 0.
3. **conditions-existence** — Prérequis manquants pour la variante logarithme.
4. **regle-hopital** — Conditions d'application incomplètes (`g' ≠ 0`, existence de la limite).
5. **equations-droite-plan** — Variante deux-points non valide pour `x_A = x_B`.
6. **droites-paralleles-perpendiculaires** — Exclut implicitement les droites verticales.
7. **forme-polaire-conversion** — Variante `tan θ = b/a` sans gestion du quadrant.

**Points historiques :**
- `regle-hopital` (1696, l'Hôpital d'après Bernoulli) : sûre, avec la nuance déjà présente.
- `limites-definissant-e` (1683, Jacques Bernoulli) : à vérifier, mais déjà marqué `approximatif`.

**Niveau / difficulté / prérequis :** cohérents partout sauf la mineure notée ci-dessus pour `conditions-existence`.

**Langue française :** RAS — pas de faute, pas de phrase trop difficile, les décimaux utilisent bien la virgule française (`2{,}5`, `0{,}7`, etc.), et tous les exercices/QCM sont bien construits.

Aucun fichier n'a été modifié (consigne respectée).".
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
