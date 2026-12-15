import { z } from 'zod';
import { CommonFields } from './common';

// Familles de symboles (F1) — l''ordre de cette liste = ordre de navigation
// (typ. getAdjacentSymbols).
export const SYMBOL_FAMILIES = [
  'operateurs',
  'relations',
  'ensembles',
  'logique',
  'analyse',
  'geometrie',
  'grec',
  'probabilites',
  'fonctions',
] as const;
export type SymbolFamily = (typeof SYMBOL_FAMILIES)[number];

export const UNICODE_RE = /^U\+[0-9A-Fa-f]{4,6}$/;

export const SymbolSchema = CommonFields.omit({ stage: true, difficulty: true }).extend({
  // stage/difficulty sont FACULTATIFS pour un symbole (assouplissement F1).
  stage: z.number().int().min(1).max(16).optional(),
  difficulty: z.number().int().min(1).max(7).optional(),
  /** Le vrai caractère Unicode (un seul point de code). */
  glyph: z.string().min(1),
  /** Rendu LaTeX du symbole (ex. \\sum). */
  latex: z.string().min(1),
  /** Commandes LaTeX utilisées par ce symbole (graph F3, recherche par commande). */
  macros: z.array(z.string()).default([]),
  /** Point de code, ex. U+2211. Vérifié contre le glyph par check:content. */
  unicode: z.string().regex(UNICODE_RE),
  /** Nom court localisé. */
  name: z.string().min(1),
  family: z.enum(SYMBOL_FAMILIES),
  /** Phrase lue à voix haute. */
  reading: z.string().min(1),
  /** Noms usuels (ex. sigma pour la somme). */
  aliases: z.array(z.string()).default([]),
  usage: z.string().min(1),
  /** 1 à 3 exemples LaTeX. */
  examples: z.array(z.string()).min(1).max(3).default([]),
  /** Symboles à ne pas confondre (homoglyphes déclarés, avec une note). */
  confusions: z.array(z.object({ symbol: z.string(), note: z.string().default('') })).default([]),
  related: z.array(z.string()).default([]),
});
export type Symbol = z.infer<typeof SymbolSchema>;