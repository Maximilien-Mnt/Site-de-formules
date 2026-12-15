import { z } from 'zod';
import { CommonFields } from './common';
import { ALL_DOMAINS } from '@/data/taxonomy';

export const TermSchema = CommonFields.omit({ subject: true, stage: true, difficulty: true }).extend({
  // stage/difficulty sont FACULTATIFS pour un terme (assouplissement F1).
  stage: z.number().int().min(1).max(16).optional(),
  difficulty: z.number().int().min(1).max(7).optional(),
  term: z.string().min(1),
  definition: z.string().min(1),
  domain: z.enum(ALL_DOMAINS),
  related: z.array(z.string()).default([]),
});
export type Term = z.infer<typeof TermSchema>;