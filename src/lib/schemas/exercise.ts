import { z } from "zod";
import { CommonFields, RichText } from "./common";

const NumericAnswer = z.object({
  type: z.literal("numeric"),
  value: z.number(),
  tolerance: z
    .object({
      abs: z.number().nonnegative().optional(),
      rel: z.number().nonnegative().optional(),
    })
    .optional(),
  unit: z.string().optional(),
});

const ExpressionAnswer = z.object({
  type: z.literal("expression"),
  accepted: z.array(z.string().min(1)).nonempty(),
});

const Answer = z.union([NumericAnswer, ExpressionAnswer]);

export const ExerciseSchema = CommonFields.extend({
  kind: z.enum(["numeric", "qcm", "open"]),
  statement: z.string().min(1),
  answer: Answer.optional(),
  solution: z.array(RichText).nonempty(),
  hints: z.array(RichText).length(3),
  pitfall: RichText.optional(),
  formulas: z
    .array(
      z.object({
        id: z.string().min(1),
        role: z.enum(["main", "support"]),
      }),
    )
    .nonempty(),
  taxonomy: z.object({
    theme: z.string().min(1),
    subtheme: z.string().optional(),
  }),
});
export type Exercise = z.infer<typeof ExerciseSchema>;
export type { NumericAnswer, ExpressionAnswer, Answer as ExerciseAnswer };
