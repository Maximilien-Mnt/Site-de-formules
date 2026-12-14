import { z } from 'zod';

// RichText : chaîne contenant de la LaTeX entre $…$ ou $$…$$.
// Déclaré ici comme string ; le rendu KaTeX incombe aux composants Math/RichText (F4).
export const RichText = z.string().describe('Texte riche (LaTeX entre $…$ ou $$…$$)');
export type RichText = string;

// Texte localisé : le français est obligatoire, l'anglais facultatif (préparation i18n).
export const LocalizedText = z.object({
  fr: z.string().min(1, { message: 'le français est obligatoire' }),
  en: z.string().optional(),
});
export type LocalizedText = z.infer<typeof LocalizedText>;

export const CommonFields = z.object({
  /** Identifiant stable, kebab-case ASCII. Ne change jamais. */
  id: z.string().min(1),
  /** Slug de l'URL. Un changement d'id/slug ajoute l'ancien à previousSlugs. */
  slug: z.string().min(1),
  /** Anciennes valeurs de slug conservées pour les redirections. */
  previousSlugs: z.array(z.string()).default([]),
  /** Matière : maths par défaut. */
  subject: z.string().default('maths'),
  /** Niveau scolaire : 1 (CP) à 16 (Master et plus). */
  stage: z.number().int().min(1).max(16),
  /** Difficulté relative au niveau : 1 (Découverte) à 7 (Approfondissement). */
  difficulty: z.number().int().min(1).max(7),
  /** Mots-clés pour le filtrage / la recherche. */
  tags: z.array(z.string()).default([]),
  /** Contenu relu et validé. */
  reviewed: z.boolean().default(false),
  /** Source du contenu (texte libre). */
  source: z.string().optional(),
  /** Horodatage de création (ISO 8601). */
  createdAt: z.string(),
  /** Horodatage de mise à jour (ISO 8601). */
  updatedAt: z.string(),
});
export type CommonFields = z.infer<typeof CommonFields>;
