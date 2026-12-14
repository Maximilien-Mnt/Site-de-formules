import { z } from 'zod';
import { CommonFields } from './common';

export const SymbolSchema = CommonFields.extend({
  glyph: z.string().min(1),
  latex: z.string().min(1),
  macros: z.array(z.string()).default([]),
  unicode: z.string().regex(/^U\+[0-9A-Fa-f]{4}$/),
  name: z.string().min(1),
  family: z.string().min(1),
  reading: z.string().min(1),
  aliases: z.array(z.string()).default([]),
  usage: z.string().min(1),
  confusions: z.array(z.string()).default([]),
  examples: z.array(z.string()).default([]),
});
export type Symbol = z.infer<typeof SymbolSchema>;
