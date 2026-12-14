import { z } from 'zod';
import { CommonFields, RichText } from './common';

const AnswerValue = z.union([z.number(), z.string()]);

export const ExerciseSchema = CommonFields.extend({
  statement: z.string().min(1),
  answer: z.object({
    type: z.enum(['numeric', 'expression', 'mcq']),
    value: AnswerValue,
    tolerance: z.number().nonnegative().optional(),
    options: z.array(z.object({ id: z.string(), label: z.string() })).optional(),
  }),
  solution: z.array(RichText).nonempty(),
  hints: z.array(RichText).length(3),
  pitfall: z.array(RichText).optional(),
  formulas: z.array(
    z.object({
      id: z.string().min(1),
      role: z.enum(['main', 'support']),
    }),
  ).nonempty(),
  taxonomy: z.object({
    theme: z.string().min(1),
    subtheme: z.string().optional(),
  }),
});
export type Exercise = z.infer<typeof ExerciseSchema>;
