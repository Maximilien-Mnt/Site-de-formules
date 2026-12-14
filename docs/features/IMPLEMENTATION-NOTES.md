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
