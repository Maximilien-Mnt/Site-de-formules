import { describe, it, expect } from "vitest";
import {
  ExerciseSchema,
  QuestionSchema,
  type Exercise,
  type Question,
} from "@/lib/schemas";

const now = "2026-01-01T00:00:00.000Z";

const baseCommon = {
  id: "x-1",
  slug: "x-1",
  subject: "math",
  stage: 3,
  difficulty: 2,
  tags: [],
  reviewed: false,
  createdAt: now,
  updatedAt: now,
};

describe("ExerciseSchema", () => {
  it("accepte un exercice numérique avec tolérance absolue", () => {
    const ex: Exercise = ExerciseSchema.parse({
      ...baseCommon,
      kind: "numeric",
      statement: "Calculez $x$.",
      answer: {
        type: "numeric",
        value: 10,
        tolerance: { abs: 0.5 },
        unit: "cm",
      },
      solution: ["Étape 1."],
      hints: ["Indice 1", "Indice 2", "Indice 3"],
      pitfall: "Ne pas confondre $a$ et $b$.",
      formulas: [{ id: "pythagore", role: "main" }],
      taxonomy: { theme: "trigonometrie" },
    });
    expect(ex.kind).toBe("numeric");
    expect(ex.hints).toHaveLength(3);
  });

  it("accepte un exercice expression avec accepted", () => {
    const ex: Exercise = ExerciseSchema.parse({
      ...baseCommon,
      kind: "numeric",
      statement: "Donnez $x$.",
      answer: { type: "expression", accepted: ["$\\frac{1}{2}$", "$0.5$"] },
      solution: ["Étape."],
      hints: ["", "", ""],
      formulas: [{ id: "f", role: "main" }],
      taxonomy: { theme: "algebre" },
    });
    expect(ex.answer?.type).toBe("expression");
    const ans = ex.answer;
    if (ans?.type === "expression") expect(ans.accepted).toHaveLength(2);
  });

  it("rejet si hints n'a pas 3 entrées", () => {
    expect(() =>
      ExerciseSchema.parse({
        ...baseCommon,
        kind: "numeric",
        statement: "S",
        solution: ["Sol"],
        hints: ["un", "deux"], // seulement 2
        formulas: [{ id: "f", role: "main" }],
        taxonomy: { theme: "algebre" },
      }),
    ).toThrow();
  });

  it("rejet si pitfall est un tableau (doit être un RichText singulier)", () => {
    expect(() =>
      ExerciseSchema.parse({
        ...baseCommon,
        kind: "numeric",
        statement: "S",
        solution: ["Sol"],
        hints: ["", "", ""],
        pitfall: ["un", "deux"] as unknown as string,
        formulas: [{ id: "f", role: "main" }],
        taxonomy: { theme: "algebre" },
      }),
    ).toThrow();
  });
});

describe("QuestionSchema", () => {
  it("accepte un QCM avec whyWrong sur les options", () => {
    const q: Question = QuestionSchema.parse({
      ...baseCommon,
      type: "mcq",
      prompt: "Quelle expression ?",
      options: [
        { id: "a", content: "$c^2$", correct: true },
        {
          id: "b",
          content: "$c$",
          correct: false,
          whyWrong: "C'est la formule X.",
        },
      ],
      explanation: ["Rappel."],
      hints: ["", "", ""],
      taxonomy: { theme: "algebre" },
      source: "generated",
    });
    expect(q.type).toBe("mcq");
    expect(q.options).toHaveLength(2);
    expect(q.options?.[1]?.whyWrong).toMatch(/C'est la formule/);
  });

  it("accepte une question numérique", () => {
    const q: Question = QuestionSchema.parse({
      ...baseCommon,
      type: "numeric",
      prompt: "Valeur ?",
      answer: { type: "numeric", value: 5, tolerance: { rel: 0.1 } },
      explanation: ["5."],
      hints: ["", "", ""],
      taxonomy: { theme: "algebre" },
      source: "exercise",
    });
    expect(q.answer?.type).toBe("numeric");
    expect(q.source).toBe("exercise");
  });

  it("rejet si options vides pour un QCM", () => {
    expect(() =>
      QuestionSchema.parse({
        ...baseCommon,
        type: "mcq",
        prompt: "P",
        options: [],
        explanation: ["E"],
        hints: ["", "", ""],
      }),
    ).toThrow();
  });

  it("rejet si hints n'a pas 3 entrées", () => {
    expect(() =>
      QuestionSchema.parse({
        ...baseCommon,
        type: "numeric",
        prompt: "P",
        answer: { type: "numeric", value: 1 },
        explanation: ["E"],
        hints: ["un"], // seulement 1
      }),
    ).toThrow();
  });
});
