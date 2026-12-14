import { z } from 'zod';
import { CommonFields, RichText } from './common';

export const CuratedCollectionSchema = CommonFields.extend({
  title: z.string().min(1),
  description: z.array(RichText).optional(),
  items: z.array(z.string()).default([]),
  visible: z.boolean().default(true),
});
export type CuratedCollection = z.infer<typeof CuratedCollectionSchema>;
