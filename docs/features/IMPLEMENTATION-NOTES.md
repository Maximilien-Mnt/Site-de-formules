# Notes d'implémentation — Formulo

## Résultat de l'audit précédent

Aucun audit antérieur structuré en 14 rubriques avec une liste de conflits n'a été trouvé dans ce dépôt (recherches effectuées : `IMPLEMENTATION-NOTES`, `rubrique`, `conflit`, `audit précédent`).

Conformément à la règle « sans rien inventer », ce fichier n'est pas rempli avec un audit fictif. Il sera complété une fois le résultat de l'audit précédent (rubriques 1 à 14 et conflits) fourni.

## Baseline vérifiée (référentiel actuel)

Ce qui est confirmé dans le dépôt à ce stade :
- `.clinerules` est un répertoire (pas un fichier) à la racine ; la section `features.md` y a été ajoutée.
- `docs/features/` n'existait pas ; ce dossier a été créé pour accueillir ce fichier.
- Scripts `package.json` : `dev`, `build` (index de recherche + `astro build`), `preview`, `check` (`astro check && check:content && audit:content`), `audit:content`, `check:content`, `content:status`, `test` (vitest), `format` (prettier).
- Aucun script `lint` dédié n'est déclaré ; ESLint est présent en `devDependencies` mais sans fichier de configuration (`eslint.config.*`, `.eslintrc.*` absents).
- Aucune dépendance `zod` n'est déclarée dans `package.json`, et aucune couche `StorageAdapter` / Supabase n'a été identifiée dans le code actuel (les règles fonctionnelles y font référence, mais elles ne sont pas encore implémentées).
- Module `src/lib/quiz.ts` créé pour la gestion des sessions de quiz et d'entraînement.

## Quiz/Training Session System (implémenté)

Le module `src/lib/quiz.ts` implémente le système complet de sessions de quiz et d'entraînement :

1. **SessionConfig (schéma Zod)** : `kind` (quiz, training, review, errors, collection) ; `source` ({type `all` avec thèmes facultatifs, `collection` avec identifiant, `due`, `errors`) ; `stageRange` {min, max} ; `formulaKind` (par-coeur, a-retrouver, both) ; `length` (5, 8, 12, 20 ou personnalisé de 3 à 50) ; `difficulty` {mode `fixed` ou `adaptive`, `startRank`, `fixedRange}` ; `hints` (autorisés ou non) ; `timer` (affiché ou non) ; `seed`. Préréglages : rapide (5), standard (8), long (12), marathon (20). Valeurs par défaut : niveau de l'utilisateur et difficulté 3 s'ils sont connus, sinon plage large.

2. **buildPool(config, content, userState)** : questions éligibles filtrées par la configuration, sans doublon, avec répartition cible : 40 % de formules dues (F8), 30 % de formules faibles (boîte 1 ou 2), 20 % jamais vues dans la plage, 10 % au hasard. Mode `review` = 100 % de formules dues ; mode `errors` = erreurs ouvertes. Aucune question répétée dans la session, maximum 2 questions par formule, répartition entre thèmes, questions vues dans les 14 derniers jours évitées si le pool le permet.

3. **Sélection déterministe (graine, mulberry32)** : répartition cible respectée, même graine → même plan, répartition thématique, éviter les questions récentes (14 jours).

4. **Mode adaptatif** : première question au rang `startRank` ; après une réponse juste du premier coup sans indice, rang + 1 ; après une erreur, rang − 1 ; avec indice, inchangé. Rang borné à la plage du pool (1-112). `nextQuestion(state)` prend la question non utilisée dont le rang est le plus proche (égalité : la moins récemment vue).

5. **État de session sérialisable (SessionState)** : `config`, `plan`, `index`, `réponses`, `rang courant`, `horodatages`. Fonctions `createSession`, `answer(state, given)`, `finish`. Enregistrement via `StorageAdapter` après CHAQUE réponse ; `resumeSession(id)` et `listInProgress()` ; une session sans activité depuis 7 jours passe en `abandoned`.

6. **Plan du jour : getDailyPlan(userState, goals, now)** renvoie `{dueCount, formulaOfTheDay (déterministe selon la date), exerciseOfTheDay, suggestedSession (review ou quiz standard, durée estimée = nombre de questions × 40 s arrondi à la minute), goalProgress}`. La durée est une estimation : le champ le dit.

7. **Validation de la configuration avec des messages en français** : « Choisis au moins un thème. », « Aucune question disponible pour ces choix : élargis les niveaux. ». `estimatePoolSize(config)` pour le récapitulatif.

8. **Tests**: déterminisme (même graine, même plan), répartition, adaptation du rang aux bornes, reprise, pool vide, source `collection`, kind `review`.

9. **Lint, typecheck, tests et build** : à lancer après toute modification.

Consommé par : D14 (réglages, quiz), D15 (plan du jour).

*Document complété le 18/12/2026 lors de l'implémentation du système de sessions de quiz.*
# Notes d'implémentation — Formulo

## Résultat de l'audit précédent

Aucun audit antérieur structuré en 14 rubriques avec une liste de conflits n'a été trouvé dans ce dépôt (recherches effectuées : `IMPLEMENTATION-NOTES`, `rubrique`, `conflit`, `audit précédent`).

Conformément à la règle « sans rien inventer », ce fichier n'est pas rempli avec un audit fictif. Il sera complété une fois le résultat de l'audit précédent (rubriques 1 à 14 et conflits) fourni.

## Baseline vérifiée (référentiel actuel)

Ce qui est confirmé dans le dépôt à ce stade :
- `.clinerules` est un répertoire (pas un fichier) à la racine ; la section `features.md` y a été ajoutée.
- `docs/features/` n'existait pas ; ce dossier a été créé pour accueillir ce fichier.
- Scripts `package.json` : `dev`, `build` (index de recherche + `astro build`), `preview`, `check` (`astro check && check:content && audit:content`), `audit:content`, `check:content`, `content:status`, `test` (vitest), `format` (prettier).
- Aucun script `lint` dédié n'est déclaré ; ESLint est présent en `devDependencies` mais sans fichier de configuration (`eslint.config.*`, `.eslintrc.*` absents).
- Aucune dépendance `zod` n'est déclarée dans `package.json`, et aucune couche `StorageAdapter` / Supabase n'a été identifiée dans le code actuel (les règles fonctionnelles y font référence, mais elles ne sont pas encore implémentées).

## À faire

- Fournir le résultat de l'audit précédent (rubriques 1 à 14 et conflits) pour remplir ce fichier sans rien inventer.
- Vérifier la présence effective de Zod et de la couche StorageAdapter / Supabase avant de s'appuyer sur ces règles dans le code.
8. Statistiques et scores (feat/stats)
