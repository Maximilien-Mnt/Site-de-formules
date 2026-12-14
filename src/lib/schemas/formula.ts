import { z } from 'zod';
import { CommonFields, type CommonFields as Common, RichText } from './common';

const Variable = z.object({
  /** Symbole en LaTeX, ex. \\pi ou A. */
  symbol: z.string().min(1),
  name: z.string().min(1),
  description: z.string().min(1),
  unit: z.string().optional(),
});

export const FormulaSchema = CommonFields.extend({
  kind: z.enum(['par-coeur', 'a-retrouver']),
  latex: z.string().min(1),
  spoken: z.string().optional(),
  variables: z.array(Variable).default([]),
  /** Une phrase décrivant l'usage de la formule. */
  usage: z.string().min(1),
  description: z.string().min(1),
  explanation: z.array(RichText).nonempty(),
  proof: z.array(RichText).optional(),
  history: z.array(RichText).optional(),
  graph: z.record(z.string(), z.unknown()).optional(),
  methods: z.array(RichText).default([]),
  applications: z.array(RichText).default([]),
  pitfalls: z.array(RichText).default([]),
  taxonomy: z.object({
    theme: z.string().min(1),
    subtheme: z.string().optional(),
  }),
});
export type Formula = z.infer<typeof FormulaSchema>;

export type FormulaInput = Omit<Common, 'id' | 'slug' | 'createdAt' | 'updatedAt'> & {
  id: Common['id'];
  slug: Common['slug'];
  createdAt: Common['createdAt'];
  updatedAt: Common['updatedAt'];
};
