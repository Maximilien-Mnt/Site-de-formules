# Rapport — Symboles générés par IA

## Incertitudes

- **stage / difficulty** : laissés vides pour tous les symboles (lots 1 à 4). Incertain du niveau d'introduction dans les programmes scolaires courants (par exemple, à partir de quel niveau est introduit \partial, \nabla, \prod, etc.). Conformément aux règles, ces champs sont laissés vides en cas de doute.
- **\lim (limite)** : omis de la génération car ce n'est pas un glyphe Unicode unique (c'est un opérateur texte multi-caractères). Le schéma Symbol requiert un seul point de code. À reprendre si un glyphe représentatif est identifié.
- **Aucune information historique** n'a été incluse dans les champs `usage` ou `reading`, conformément à la règle « N'écris AUCUNE information historique ».

## Détails par lot

- **Lot 1** (opérateurs) : 13 fichiers créés. `divise` (slug) utilisé pour l'opérateur \div.
- **Lot 2** (opérateurs fin + relations) : 15 fichiers créés. La relation \mid utilise le slug `est-diviseur` car `divise` était déjà pris par l'opérateur \div du lot 1.
- **Lot 3** (ensembles) : 13 fichiers créés. `appartient` et `ensemble-vide` existaient déjà, non recréés. `parties-ensemble` utilise le caractère astral 𝒫 U+1D4AB (généré par `String.fromCodePoint`).
- **Lot 4** (logique + début analyse) : 13 fichiers créés. `pour-tout` existait déjà, non recréé. `\lim` omis (voir ci-dessus).
- **Lot 5** (analyse suite + géométrie + grec) : 30 fichiers créés. `delta-majuscule` existait déjà (lot 4), non recréé. Homoglyphes déclarés : δ (`delta-minuscule` ↔ `delta`), → (`tend-vers` ↔ `vecteur-ab`).
- **Lot 6** (probabilités + fonctions) : 4 fichiers créés. Sautés (pas de glyphe Unicode unique) : coefficient binomial `\binom`, réciproque f^{-1}, exponentielle `\exp`, `\ln`, `\log`, `\sin`, `\cos`, `\tan`. Ces symboles sont des noms de fonctions ou expressions multi-caractères sans glyphe dédié.

## Notes de vérification

- Les points de code Unicode (`unicode`) ont été calculés par `node -e` à partir du glyph, jamais écrits de mémoire.
- Les confusions déclarées sont limitées aux paires réelles et certaines (± ↔ ∓ dans le lot 1, δ et → dans le lot 5).
- `reviewed: false` et `source: ia-a-verifier` sur tous les fichiers.
- `status: draft` sur tous les fichiers.
- \sqrt{} utilisé (avec argument vide) car \sqrt seul ne compile pas avec KaTeX.