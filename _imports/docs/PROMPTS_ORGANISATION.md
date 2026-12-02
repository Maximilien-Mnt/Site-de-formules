# Groupe 2 — Implémenter le modèle d'organisation définitif

Le modèle est décrit dans `docs/MODELES_ORGANISATION.md` : trois couches (contenu, organisation, expériences), sept axes (domaine, thème, niveau, difficulté, intention, parcours, dépendance) et neuf expériences. Les **données** sont déjà écrites (26 thèmes, 5 parcours, 26 intentions) ; ces prompts créent les schémas, les chargeurs, les pages et les composants **en réutilisant ce qui existe** (`src/lib/content.ts`, `filters.ts`, `filter-store.ts`, `search.ts`, `neighbors.ts`, `graph.ts`, `progress.ts`, `srs.ts`, `exercise-filters.ts`).

## Ce que tu dois faire toi-même

1. Le groupe 1 doit être terminé au moins jusqu'à L4.2 (les formules des lots 2 à 4 sont dans `src/content`).
2. Si le dossier `_import/` n'existe plus, dézippe de nouveau `lots-2-3-4-et-organisation.zip` dans `_import/` à la racine du dépôt.
3. Lance `node scripts/compare-import.mjs _import --copy-new --with-structure` : il copie dans `src/content` les dossiers `themes`, `theme-texts`, `paths`, `path-texts`, `intents`, `intent-texts` (les fichiers de contenu déjà copiés sont ignorés). Vérifie que `scripts/audit-structure.mjs` est bien dans `scripts/`.
4. `git add -A` puis `git commit -m "structure: thèmes, parcours, intentions (données)"`.
5. Envoie les prompts dans l'ordre, **une nouvelle tâche chacun**. Les prompts « Plan » ne modifient rien : valide leur réponse avant de passer au suivant.
6. À la fin, publie la structure avec `npm run content:status -- published --all` (les formules, exercices, thèmes, parcours et intentions passent ensemble en `published`) ou lot par lot comme au groupe 1.

## Ordre et dépendances

| Prompt | Mode | Dépend de | Résultat |
|---|---|---|---|
| G2.1 | Plan | — | analyse de l'existant et validation du modèle |
| G2.2 | Act | G2.1 | schémas, chargeurs, `audit:structure` |
| G2.3 | Act | G2.2 | fiche de formule enrichie |
| G2.4 | Act | G2.2 | pages thèmes |
| G2.5 | Act | G2.2 | catalogue à facettes |
| G2.6 | Act | G2.4, G2.5 | accueil adaptatif et intentions |
| G2.7 | Act | G2.2 | parcours et suivi |
| G2.8 | Act | G2.2 | decks de révision par thème |
| G2.9 | Act | G2.2, G2.7 | exercices et progression par thème |
| G2.10 | Act | G2.4 | formulaire imprimable |
| G2.11 | Act | G2.10 | mon formulaire (favoris) |
| G2.12 | Act | G2.3 | carte des prérequis |
| G2.13 | Act | G2.2 | frise historique |
| G2.14 | Act | G2.4, G2.5 | recherche enrichie |
| G2.15 | Act | tous | navigation, SEO, sitemap |
| G2.16 | Act | tous | tests, CI, budgets |
| G2.17 | Plan | tous | revue finale et backlog |

## Les prompts

### G2.1 — Mode : Plan — Analyser l'existant et valider le modèle
~~~
Lis docs/MODELES_ORGANISATION.md, docs/ARCHITECTURE.md, docs/DESIGN.md, docs/ROADMAP.md, src/content.config.ts, src/data/taxonomy.ts, les fichiers de src/lib (content.ts, filters.ts, filter-store.ts, search.ts, neighbors.ts, graph.ts, progress.ts, srs.ts, exercise-filters.ts, exercise-next.ts), les pages de src/pages/fr (accueil, formules, exercices, reviser, progression) et les dossiers src/content/themes, paths, intents (avec leurs textes). Sans modifier de fichier :
1) Décris en 15 lignes l'organisation actuelle (routes, données, filtres, stockage local) et ce que le modèle ajoute.
2) Repère les conflits ou doublons : par exemple ce que fait déjà neighbors.ts, ce que représente graph.ts, la clé de stockage de progress.ts, les noms de routes.
3) Pour chaque prompt G2.2 à G2.16, indique les fichiers à créer ou modifier et les tests à écrire.
4) Liste les décisions à prendre (langues des routes, URL des thèmes, clés de stockage versionnées) avec ta recommandation, et les risques (volume, impression, accessibilité).
50 lignes maximum, puis attends ma validation.
~~~

### G2.2 — Mode : Act — Schémas, chargeurs, vérifications
~~~
Applique la décision de G2.1 sur les noms de routes et de clés de stockage : <colle ici les décisions>.
1) Dans src/content.config.ts, ajoute les collections themes, theme-texts, paths, path-texts, intents et intent-texts, en suivant exactement le modèle de formulas et formula-texts (données neutres + textes par langue). Schémas : themes (order entier unique, pdfSection facultatif, domain, icon, levels [min, max], formulas non vide, status) ; paths (order, levels, steps: [{ id, formulas }], status) ; intents (order, domain, formulas, status) ; textes : title, summary, studyTip pour les thèmes ; title, summary, steps.<id>.title pour les parcours ; label, hint pour les intentions.
2) Dans src/lib/content.ts, ajoute getThemes(), getTheme(slug), getThemeOfFormula(id), getPaths(), getPath(slug), getIntents(), getIntent(slug), avec repli de langue sur le français et, en production, seulement les éléments published (même règle que les formules).
3) Classe dans un thème les formules de mon dépôt que la structure ne connaît pas (liste donnée par `node scripts/audit-structure.mjs`) : propose le thème dans ta réponse et applique-le si la décision est claire.
4) Ajoute dans package.json les scripts "audit:structure": "node scripts/audit-structure.mjs" et ajoute-le à la fin de "check". Ajoute les clés i18n dans src/i18n/ui/fr.json. Tests Vitest : une formule dans un seul thème, ordre des étapes, repli de langue, filtre de statut.
Lance npm run check:content, npm run audit:structure, npm run check et npm run build. Résume en 10 lignes.
~~~

### G2.3 — Mode : Act — La fiche de formule devient le centre de la navigation
~~~
Relis src/pages/fr/formules/[slug].astro, src/lib/neighbors.ts, src/lib/graph.ts et src/lib/content.ts. Enrichis la fiche d'une formule, sans casser les sections existantes : 1) fil d'Ariane Accueil > Thèmes > <thème> > <formule> ; 2) bloc « Dans le même thème » avec la formule précédente et la suivante selon l'ordre du thème (réutilise neighbors.ts s'il convient, sinon étends-le avec un mode « thème ») ; 3) bloc « À savoir avant » (prérequis directs, avec leur niveau) et « Pour aller plus loin » (formules qui citent celle-ci) ; 4) rappel « À ne pas confondre avec » à partir de confusedWith, avec une phrase d'une ligne par formule ; 5) chips des intentions qui contiennent la formule. Respecte docs/DESIGN.md, le thème sombre et le mobile ; tout est accessible au clavier. Tests (voisins, prérequis, absence de blocs vides), npm run check et npm run build.
~~~

### G2.4 — Mode : Act — Pages des thèmes
~~~
Crée /fr/themes (grille de cartes : icône Lucide, titre, résumé, nombre de formules, tranche de niveaux, domaine en couleur) et /fr/themes/[slug] (titre, résumé, conseil d'étude, liste des formules dans l'ordre du fichier regroupées visuellement par niveau, avec badge de difficulté, et liens vers les exercices et les fiches de révision du thème). Vérifie que chaque nom d'icône du champ icon existe dans lucide-react et prévois une icône de repli. Fil d'Ariane, liens dans l'en-tête et le pied de page, pages statiques avec repli sur le français. Réutilise les composants existants (cartes de formule, badges). Tests de rendu, npm run check, npm run build.
~~~

### G2.5 — Mode : Act — Catalogue à facettes
~~~
Relis src/pages/fr/formules/index.astro, src/lib/filters.ts, src/lib/filter-store.ts et src/lib/search.ts. Ajoute au catalogue le filtre Thème (état dans l'URL, ?theme=<slug>), combinable avec niveau, domaine et difficulté, ainsi que des facettes « contenu » dérivées des sections des textes (avec démonstration, avec graphique, avec histoire, avec exercices). Affiche les compteurs par facette, un bouton « réinitialiser », un tri (difficulté, niveau, alphabétique, date d'origine) et la préférence de niveau de l'utilisateur (stockage local versionné) qui présélectionne le niveau sans l'imposer. Garde l'index unique côté client et les budgets de performance. Tests des filtres combinés et de l'état d'URL, npm run check, npm run build.
~~~

### G2.6 — Mode : Act — Accueil adaptatif et « Que cherches-tu ? »
~~~
Relis la page d'accueil actuelle (src/pages/fr/index.astro) et src/lib/progress.ts. Réorganise l'accueil : 1) bloc « Que cherches-tu ? » (les 26 intentions, libellé et hint, repliable sur mobile) ; au clic, les formules de l'intention en cartes compactes avec un lien « Voir tout le thème » ; 2) sélecteur de niveau (mémorisé en local) qui met en avant le parcours correspondant ; 3) bloc « Reprendre » (dernière formule vue, parcours en cours) à partir de progress.ts ; 4) grille des thèmes (limitée au niveau choisi, bouton « tout voir ») ; 5) formule du jour déterministe par date UTC, jamais un brouillon. Ajoute les pages statiques /fr/intentions/[slug]. Tout est utilisable au clavier et annoncé aux lecteurs d'écran. Tests (choix déterministe, comptes), npm run check, npm run build.
~~~

### G2.7 — Mode : Act — Parcours et suivi de progression
~~~
Relis src/lib/progress.ts et src/pages/fr/progression. Crée /fr/parcours (cartes des 5 parcours : niveaux, nombre de formules, avancement) et /fr/parcours/[slug] (étapes = thèmes ; chaque formule a les états « vu » et « maîtrisé » ; barre d'avancement par étape et par parcours ; bouton « Reprendre où j'en étais »). Étends progress.ts pour stocker ces états avec une clé versionnée, sans casser les données existantes (migration silencieuse), avec export et import JSON. Le parcours formulaire-complet suit l'ordre du PDF. Ajoute l'avancement par thème et par parcours dans /fr/progression. Tests (migration, valeurs corrompues, calcul des pourcentages), npm run check, npm run build.
~~~

### G2.8 — Mode : Act — Decks de révision par thème
~~~
Relis src/lib/srs.ts, les pages src/pages/fr/reviser et la définition des fiches existantes. Ajoute des decks générés automatiquement : un deck par thème, par parcours et par niveau (aucune donnée à saisir). Sur /fr/reviser, choix du deck, nombre de cartes du jour par deck, et lien depuis les pages thème et parcours. Les cartes existantes et leur état de répétition espacée sont conservés (mêmes identifiants de carte). Ajoute des cartes « formule à compléter » (termes masqués) uniquement si le projet n'en a pas déjà. Tests (composition des decks, aucune perte d'état), npm run check, npm run build.
~~~

### G2.9 — Mode : Act — Exercices et progression par thème
~~~
Relis src/lib/exercise-filters.ts, exercise-filter-store.ts, exercise-next.ts et src/pages/fr/exercices. Ajoute le filtre Thème (et parcours) aux exercices, l'état dans l'URL, et le comportement « exercice suivant » restreint au thème choisi. Sur chaque page thème et parcours, affiche le nombre d'exercices réussis sur le total (stockage local existant). Tests des filtres et de l'exercice suivant, npm run check, npm run build.
~~~

### G2.10 — Mode : Act — Formulaire imprimable (/fr/formulaire)
~~~
Crée /fr/formulaire : une page qui reproduit un formulaire papier. L'utilisateur choisit des thèmes (cases à cocher, tout ou rien), une tranche de niveaux et une densité (compacte, normale) ; la page affiche pour chaque thème ses formules (formule principale, variantes, variables en légende courte, sans texte long), en 2 colonnes (3 en compacte), numérotées, avec un saut de page entre les thèmes. Feuille de style @media print : A4, marges 12 mm, titres de thèmes numérotés, pas de navigation, lisible en noir et blanc. Rendu KaTeX progressif (IntersectionObserver) avec rendu complet avant impression (événement beforeprint). Bouton « Imprimer ou enregistrer en PDF » (window.print) et état des choix dans l'URL. Réutilise les composants de formule existants. Tests, npm run check, npm run build, puis vérifie l'aperçu avant impression.
~~~

### G2.11 — Mode : Act — Mon formulaire (favoris et partage)
~~~
Ajoute une étoile « favori » sur les cartes et les fiches de formule (stockage local versionné). Crée /fr/mon-formulaire : favoris regroupés par thème, réorganisables, avec la même mise en page imprimable que /fr/formulaire (réutilise les composants), un bouton d'impression, un lien de partage qui encode les identifiants dans l'URL (#ids=a,b,c, sans serveur) et un export/import JSON. Gère sans erreur les identifiants inconnus (formule retirée ou en brouillon). Tests (encodage du lien, identifiants inconnus), npm run check, npm run build.
~~~

### G2.12 — Mode : Act — Carte des prérequis (/fr/carte)
~~~
Relis src/lib/graph.ts et src/lib/graph.test.ts : réutilise ce qui existe. Génère à la compilation le graphe des prérequis (nœuds = formules publiées, arêtes = prerequisites) et crée /fr/carte : graphe en couches (niveau en abscisse), couleur par domaine, recherche d'un nœud, survol et focus clavier, clic = fiche, filtres thème et niveau. Pas de nouvelle dépendance lourde (SVG maison ou la bibliothèque déjà présente). Équivalent texte accessible (liste imbriquée). Sur les fiches, mini-carte « À savoir avant » (profondeur 2). Tests du calcul du graphe (aucun cycle, niveaux cohérents), npm run check, npm run build.
~~~

### G2.13 — Mode : Act — Frise historique (/fr/histoire)
~~~
Crée /fr/histoire : frise chronologique des formules ayant un champ originYear (dates négatives = avant J.-C.), regroupée par siècles, avec filtre par thème et niveau, lien vers la fiche et extrait de la section histoire quand elle existe. Les dates sont approximatives : affiche « vers » et un avertissement court. Aucune formule sans date n'apparaît. Version mobile verticale, version bureau en deux colonnes. Tests (ordre, dates négatives, formules sans date), npm run check, npm run build.
~~~

### G2.14 — Mode : Act — Recherche enrichie
~~~
Relis src/lib/search.ts et la palette de recherche existante. Enrichis l'index avec : thème (titre), intentions (libellés), alias, mots-clés, année d'origine ; ajoute des suggestions « Thèmes » et « Que cherches-tu ? » en tête des résultats ; résultats regroupés (formules, thèmes, intentions) ; recherche tolérante aux accents et aux fautes légères. Garde la taille de l'index sous le budget de docs/ARCHITECTURE.md. Tests de recherche (accents, intention, thème), npm run check, npm run build.
~~~

### G2.15 — Mode : Act — Navigation unifiée et référencement
~~~
Unifie la navigation : menu principal (Formules, Thèmes, Parcours, Formulaire, Carte, Histoire, Réviser), fil d'Ariane sur toutes les pages, liens thèmes et intentions dans le pied de page. Ajoute au sitemap les thèmes, parcours, intentions et formules ; données structurées JSON-LD (BreadcrumbList partout, ItemList pour les thèmes et parcours, LearningResource pour les formules) ; titres et descriptions uniques ; hreflang pour les langues disponibles. Vérifie qu'aucune page n'est orpheline (toute formule est atteignable depuis son thème et le catalogue). Tests, npm run check, npm run build.
~~~

### G2.16 — Mode : Act — Tests, CI et budgets
~~~
Ajoute `npm run audit:structure` à la CI et à npm run check. Ajoute des tests Vitest : chaque formule publiée a un thème publié, aucun lien mort dans les parcours et les intentions, tous les thèmes ont un texte français, le graphe n'a pas de cycle. Si un outil de test de bout en bout est installé, ajoute un test qui ouvre /fr/themes, un thème, /fr/parcours, /fr/formulaire, /fr/carte et /fr/histoire et vérifie le titre, un nombre minimal d'éléments et l'absence d'erreur console. Mesure le poids et le temps de chargement des nouvelles pages face aux budgets et corrige ce qui dépasse. Lance toute la batterie et résume.
~~~

### G2.17 — Mode : Plan — Revue finale et backlog
~~~
Sans modifier de fichier, relis l'ensemble : parcours utilisateur (arriver sans connaître le site, réviser un thème, préparer un formulaire imprimé, reprendre où l'on s'était arrêté), cohérence des libellés, accessibilité (clavier, lecteur d'écran, contrastes), performance mobile, ce qui manque par rapport à docs/MODELES_ORGANISATION.md. Réponds par : 1) cinq points forts ; 2) dix défauts classés par gravité ; 3) un backlog ordonné (collections éditoriales, matières supplémentaires, traductions, decks partagés). 40 lignes maximum, puis attends ma validation.
~~~
