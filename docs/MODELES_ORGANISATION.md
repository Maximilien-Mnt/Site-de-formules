# Modèles d'organisation du site et modèle général définitif

## 1. Point de départ

Le site propose aujourd'hui : un catalogue (`/fr/formules`) filtrable par domaine, niveau et difficulté, une fiche par formule, des exercices, des fiches de révision à répétition espacée, une page de progression et une recherche. Il contient 57 formules dont 12 brouillons ; les lots 2 à 4 apportent 97 formules nouvelles et remplacent 10 de ces brouillons, ce qui donne 152 formules (plus 2 brouillons à arbitrer : `derivee-chaine` et `derivee-inverse`). La navigation repose sur deux critères seulement (domaine, niveau). Un formulaire papier, lui, est organisé en **chapitres** : c'est cette logique qui manque, avec des entrées par **tâche**, par **progression** et par **impression**.

## 2. Inventaire de tous les modèles d'organisation

| # | Modèle | Question à laquelle il répond | Source des données | Coût | Décision |
|---|---|---|---|---|---|
| 1 | **Domaine** (algèbre, géométrie…) | « Dans quelle branche des maths ? » | champ `domain` (existe) | nul | ✅ facette et couleur |
| 2 | **Thème / chapitre** | « Où est-ce dans un formulaire ? » | collection `themes` (nouveau, éditorial) | moyen | ✅ **axe principal** |
| 3 | **Niveau** (1 à 7) | « À mon niveau ? » | champ `level` (existe) | nul | ✅ facette, préférence utilisateur |
| 4 | **Difficulté** (1 à 5) | « Facile ou difficile ? » | champ `difficulty` (existe) | nul | ✅ tri et badge |
| 5 | **Parcours** | « Par où commencer, dans quel ordre ? » | collection `paths` (nouveau) | moyen | ✅ |
| 6 | **Intention** | « Je veux calculer une aire / dériver… » | collection `intents` (nouveau) | moyen | ✅ |
| 7 | **Graphe de prérequis** | « Qu'est-ce que je dois savoir avant ? » | `prerequisites` (existe) | faible | ✅ dérivé |
| 8 | **Formules voisines** (liées, à ne pas confondre) | « Que ne pas mélanger ? » | `related`, `confusedWith` (existent) | nul | ✅ dans la fiche |
| 9 | **Chronologie historique** | « Quand et par qui ? » | `originYear` (existe) | faible | ✅ page `/histoire` |
| 10 | **Contenu disponible** (démonstration, graphique, histoire, exercices) | « Je veux une démonstration » | sections des textes (existe) | faible | ✅ facettes dérivées |
| 11 | **Formulaire imprimable** | « Mon formulaire papier A4 » | thèmes + formules | moyen | ✅ `/formulaire` |
| 12 | **Mon formulaire** (favoris) | « Ma sélection personnelle » | stockage local | moyen | ✅ `/mon-formulaire` |
| 13 | **Révision par decks** | « Je révise un thème » | fiches existantes + thèmes | moyen | ✅ decks automatiques |
| 14 | **Index A à Z et recherche à facettes** | « Je connais le nom » | index généré | faible | ✅ catalogue et palette |
| 15 | **Par matière** (maths, physique, chimie) | « Autre discipline » | champ `subject` (existe) | nul | 🕐 prévu, pas activé |
| 16 | **Collections éditoriales** (« À connaître par cœur », « Pièges ») | « L'essentiel » | futur drapeau ou collection | moyen | 🕐 plus tard |
| 17 | **Tags libres** | — | — | — | ❌ incohérents à grande échelle |
| 18 | **Arbre par programme national** | « Selon mon pays » | — | élevé | ❌ change trop souvent ; `pdfSection` suffit pour référencer un formulaire |

## 3. Modèle général définitif : trois couches, sept axes, neuf expériences

```
COUCHE 3  EXPÉRIENCES    Accueil · Thèmes · Parcours · Intentions · Catalogue · Fiche
(pages)                  Formulaire · Mon formulaire · Carte · Histoire · Révision · Progression
                                      ▲ lisent
COUCHE 2  ORGANISATION   éditorial : themes · paths · intents
(index)                  dérivé    : graphe de prérequis · frise · facettes · index de recherche · decks
                                      ▲ référencent par identifiant
COUCHE 1  CONTENU        formulas · formula-texts · exercises · exercise-texts   (source de vérité)
```

**Sept axes** (orthogonaux : une formule a une valeur sur chacun) :

| Axe | Nature | Stockage | Rôle |
|---|---|---|---|
| Domaine | intrinsèque | `formulas.domain` | couleur, facette |
| Thème | éditorial, **un seul** par formule | `themes.formulas` | chapitre, formulaire, decks |
| Niveau | intrinsèque | `formulas.level` | filtre, préférence, parcours |
| Difficulté | intrinsèque | `formulas.difficulty` | tri, badge |
| Intention | éditorial, plusieurs par formule | `intents.formulas` | entrée par la tâche |
| Parcours | éditorial, plusieurs par formule | `paths.steps` | progression guidée |
| Dépendance | intrinsèque | `prerequisites` | carte, « à savoir avant » |

**Règles d'or**

1. Une formule existe **une seule fois** ; tout le reste la référence par son identifiant.
2. Une formule a **un seul thème principal** ; les liens transversaux passent par les parcours et les intentions.
3. Ce qui se calcule ne se saisit pas : graphe, frise, facettes, decks et index sont **dérivés** à la compilation.
4. Toute chaîne affichée est dans un fichier `*-texts/<langue>/`.
5. Aucune page n'est orpheline : toute formule est atteignable depuis son thème, son parcours et le catalogue.
6. L'utilisateur reste maître : niveau, favoris et progression sont **locaux**, sans compte, exportables.

## 4. Données (fournies dans le zip)

```
themes/<slug>.yaml          order, pdfSection?, domain, icon, levels, formulas (ordre), status
paths/<slug>.yaml           order, levels, steps: [{ id: <thème>, formulas: [...] }], status
intents/<slug>.yaml         order, domain, formulas, status
*-texts/fr/<slug>.yaml      titres, résumés, conseil d'étude, libellés
```

26 thèmes (21 du formulaire PDF + 5 propres au site), 5 parcours (collège, seconde-première, terminale, supérieur, formulaire complet), 26 intentions.

## 5. Les neuf expériences

| Expérience | Route | Contenu | S'appuie sur l'existant |
|---|---|---|---|
| Accueil adaptatif | `/fr/` | niveau, intentions, parcours en cours, formule du jour | page d'accueil, `progress.ts` |
| Thèmes | `/fr/themes`, `/fr/themes/<slug>` | chapitres du formulaire | `content.ts` |
| Parcours | `/fr/parcours`, `/fr/parcours/<slug>` | étapes, suivi « vu / maîtrisé » | `progress.ts` |
| Intentions | `/fr/intentions/<slug>` | formules d'une tâche | nouveau |
| Catalogue | `/fr/formules` | facettes : thème, niveau, domaine, contenu | `filters.ts`, `filter-store.ts`, `search.ts` |
| Fiche de formule | `/fr/formules/<id>` | thème, prérequis, voisins du thème, intentions | `neighbors.ts`, `graph.ts` |
| Formulaire et Mon formulaire | `/fr/formulaire`, `/fr/mon-formulaire` | A4 imprimable, favoris | nouveau, composants de formule |
| Carte et Histoire | `/fr/carte`, `/fr/histoire` | graphe, frise | `graph.ts`, `originYear` |
| Révision et exercices | `/fr/reviser`, `/fr/exercices` | decks par thème et parcours, filtres par thème | `srs.ts`, `exercise-filters.ts` |

## 6. Adaptation et qualité

- **Adaptatif** : niveau mémorisé (présélection, mise en avant du parcours), densité compacte ou confortable, liste sur mobile et grille sur ordinateur, impression sans couleur obligatoire.
- **Performance** : génération statique, index JSON unique, rendu progressif des formules dans `/formulaire` et `/carte` (budgets du fichier `docs/ARCHITECTURE.md`).
- **Accessibilité** : clavier complet, alternative texte au graphe, libellés d'icônes, contrastes des deux thèmes.
- **Vérifications** : `npm run audit:structure` (chaque formule dans un thème, textes présents, liens valides), tests Vitest, build.
- **Évolutions** : traductions, matières supplémentaires, collections éditoriales, decks partagés.

## 7. Ordre d'implémentation

Voir `docs/PROMPTS_ORGANISATION.md` : données et schémas (G2.2), fiche et thèmes (G2.3, G2.4), catalogue et accueil (G2.5, G2.6), parcours et révision (G2.7 à G2.9), formulaire et favoris (G2.10, G2.11), carte, histoire et recherche (G2.12 à G2.14), navigation et SEO (G2.15), tests (G2.16), revue finale (G2.17).
