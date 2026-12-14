import { z } from 'zod';
import { CommonFields, RichText } from './common';

export const TermSchema = CommonFields.extend({
  term: z.string().min(1),
  definition: z.array(RichText).nonempty(),
  family: z.string().optional(),
  notations: z.array(z.string()).default([]),
  seeAlso: z.array(z.string()).default([]),
});
export type Term = z.infer<typeof TermSchema>;
