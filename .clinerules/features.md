# Règles fonctionnelles Formulo (obligatoires)
- Le contenu (formules, exercices, symboles, thèmes, questions) vit dans le dépôt et est validé par des schémas (Zod). Les données utilisateur vivent dans la base (Supabase) derrière l'interface StorageAdapter.
- Tout contenu mathématique est en LaTeX entre $…$ ou $$…$$, rendu par KaTeX avec les composants Math et RichText. Jamais de symbole mathématique Unicode dans le contenu (², √, ∑, ≤, ×…).
- Chaque identifiant est stable et ne change jamais. Un changement de slug ajoute l'ancien dans previousSlugs et crée une redirection.
- Niveau scolaire (1 à 16) et difficulté (1 à 7, relative au niveau) sont deux champs distincts. Rang global = (niveau − 1) × 7 + difficulté.
- Aucun accès direct à Supabase hors de la couche de données. RLS activée sur toutes les tables. La clé service_role n'est jamais exposée au client.
- La logique métier est faite de fonctions pures testées, jamais dans les composants.
- Rien d'inventé : si une donnée de contenu manque (explication, indice, date, correspondance), laisse le champ vide et signale-le dans le rapport. Tout contenu écrit par une IA est marqué reviewed: false.
- Après chaque tâche : lint, typecheck, tests, build, puis un commit.
