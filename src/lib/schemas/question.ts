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

export const QuestionSchema = CommonFields.extend({
  type: z.enum(["mcq", "numeric"]),
  prompt: z.string().min(1),
  options: z
    .array(
      z.object({
        id: z.string().min(1),
        content: z.string().min(1),
        correct: z.boolean(),
        whyWrong: RichText.optional(),
      }),
    )
    .optional(),
  answer: Answer.optional(),
  explanation: z.array(RichText).nonempty(),
  hints: z.array(RichText).length(3),
  pitfall: RichText.optional(),
  formulas: z
    .array(
      z.object({
        id: z.string().min(1),
        role: z.enum(["main", "support"]),
      }),
    )
    .optional(),
  taxonomy: z.object({
    theme: z.string().min(1),
    subtheme: z.string().optional(),
  }),
  source: z.enum(["manual", "generated", "exercise"]).default("manual"),
});
export type Question = z.infer<typeof QuestionSchema>;
export type { NumericAnswer, ExpressionAnswer, Answer as QuestionAnswer };
