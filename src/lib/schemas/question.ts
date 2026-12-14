import { z } from 'zod';
import { CommonFields, RichText } from './common';

export const QuestionSchema = CommonFields.extend({
  prompt: z.string().min(1),
  options: z.array(
    z.object({
      id: z.string().min(1),
      content: z.string().min(1),
      correct: z.boolean(),
      whyWrong: z.string().optional(),
    }),
  ).nonempty(),
  explanation: z.array(RichText).nonempty(),
  hints: z.array(RichText).length(3),
  pitfall: z.array(RichText).optional(),
  formulas: z.array(z.object({ id: z.string().min(1), role: z.enum(['main', 'support']) })).optional(),
  taxonomy: z.object({
    theme: z.string().min(1),
    subtheme: z.string().optional(),
  }),
  source: z.enum(['manual', 'generated', 'exercise']).default('manual'),
});
export type Question = z.infer<typeof QuestionSchema>;
