import { z } from 'zod';
import { CommonFields, RichText } from './common';

export const ThemeSchema = CommonFields.extend({
  label: z.string().min(1),
  description: z.array(RichText).optional(),
  parent: z.string().optional(),
  subthemes: z.array(z.string()).default([]),
});
export type Theme = z.infer<typeof ThemeSchema>;
