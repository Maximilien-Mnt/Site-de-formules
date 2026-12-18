import { describe, it, expect } from "vitest";
import { checkAnswer } from "@/lib/question-check";
import type { Question } from "@/lib/schemas";

const mcq = (overrides: Partial<Question> = {}): Question =>
  ({
    id: "q-mcq",
    slug: "q-mcq",
    subject: "math",
    stage: 3,
    difficulty: 2,
    tags: [],
    reviewed: false,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    type: "mcq",
    prompt: "Quelle expression ?",
    options: [
      { id: "a", content: "$a^2+b^2=c^2$", correct: true },
      {
        id: "b",
        content: "$a+b=c$",
        correct: false,
        whyWrong: "C'est la somme.",
      },
    ],
    explanation: ["Théorème de Pythagore."],
    hints: ["", "", ""],
    ...overrides,
  }) as Question;

const numeric = (overrides: Partial<Question> = {}): Question =>
  ({
    id: "q-num",
    slug: "q-num",
    subject: "math",
    stage: 3,
    difficulty: 2,
    tags: [],
    reviewed: false,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    type: "numeric",
    prompt: "Valeur ?",
    answer: { type: "numeric", value: 10, tolerance: { abs: 0 } },
    explanation: ["10."],
    hints: ["", "", ""],
    ...overrides,
  }) as Question;

describe("checkAnswer — mcq", () => {
  it("bonne option sélectionnée", () => {
    const r = checkAnswer(mcq(), "a");
    expect(r.correct).toBe(true);
    expect(r.matchedOptionId).toBe("a");
    expect(r.normalizedGiven).toBe("a");
  });

  it("mauvaise option sélectionnée", () => {
    const r = checkAnswer(mcq(), "b");
    expect(r.correct).toBe(false);
    expect(r.matchedOptionId).toBe("b");
  });

  it("option inconnue", () => {
    const r = checkAnswer(mcq(), "z");
    expect(r.correct).toBe(false);
    expect(r.matchedOptionId).toBeUndefined();
    expect(r.normalizedGiven).toBe("z");
  });

  it("saisie non-chaîne (mcq)", () => {
    const r = checkAnswer(mcq(), 42 as unknown as string);
    expect(r.correct).toBe(false);
    expect(r.matchedOptionId).toBeUndefined();
  });

  it("pas d'options déclarées", () => {
    const q = mcq({ options: undefined });
    const r = checkAnswer(q, "a");
    expect(r.correct).toBe(false);
    expect(r.matchedOptionId).toBeUndefined();
  });
});

describe("checkAnswer — numeric (tolérance absolue)", () => {
  it("valeur exacte entière", () => {
    const r = checkAnswer(numeric(), "10");
    expect(r.correct).toBe(true);
    expect(r.normalizedGiven).toBe("10");
  });

  it("virgule française 3,5 et point 3.5 équivalents", () => {
    const q = numeric({
      answer: { type: "numeric", value: 3.5, tolerance: { abs: 0 } },
    });
    expect(checkAnswer(q, "3,5").correct).toBe(true);
    expect(checkAnswer(q, "3.5").correct).toBe(true);
    expect(checkAnswer(q, "3,5").normalizedGiven).toBe("3.5");
    expect(checkAnswer(q, "3.5").normalizedGiven).toBe("3.5");
  });

  it("espaces autour du nombre", () => {
    const r = checkAnswer(numeric(), "  10  ");
    expect(r.correct).toBe(true);
    expect(r.normalizedGiven).toBe("10");
  });

  it("signe moins typographique − U+2212", () => {
    const q = numeric({
      answer: { type: "numeric", value: -5, tolerance: { abs: 0 } },
    });
    expect(checkAnswer(q, "−5").correct).toBe(true);
    expect(checkAnswer(q, "−5").normalizedGiven).toBe("-5");
  });

  it("virgule terminale 10,", () => {
    const r = checkAnswer(numeric(), "10,");
    expect(r.correct).toBe(true);
    expect(r.normalizedGiven).toBe("10");
  });

  it("virgule initiale ,5 = 0,5", () => {
    const q = numeric({
      answer: { type: "numeric", value: 0.5, tolerance: { abs: 0 } },
    });
    expect(checkAnswer(q, ",5").correct).toBe(true);
  });

  it("groupe de milliers par espace « 1 000 »", () => {
    const q = numeric({
      answer: { type: "numeric", value: 1000, tolerance: { abs: 0 } },
    });
    expect(checkAnswer(q, "1 000").correct).toBe(true);
    expect(checkAnswer(q, "1 000").normalizedGiven).toBe("1000");
  });

  it("tolérance abs respectée aux bornes", () => {
    const q = numeric({
      answer: { type: "numeric", value: 36, tolerance: { abs: 0.5 } },
    });
    expect(checkAnswer(q, "35,5").correct).toBe(true);
    expect(checkAnswer(q, "36,5").correct).toBe(true);
    expect(checkAnswer(q, "35,4").correct).toBe(false);
    expect(checkAnswer(q, "36,51").correct).toBe(false);
  });

  it("hors tolérance → wrong", () => {
    const r = checkAnswer(numeric(), "11");
    expect(r.correct).toBe(false);
    expect(r.normalizedGiven).toBe("11");
  });

  it("entrée invalide → incorrect", () => {
    const r = checkAnswer(numeric(), "abc");
    expect(r.correct).toBe(false);
    expect(r.normalizedGiven).toBe("abc");
  });

  it("vide → incorrect", () => {
    const r = checkAnswer(numeric(), "");
    expect(r.correct).toBe(false);
  });
});

describe("checkAnswer — numeric (tolérance relative)", () => {
  it("tolérance relative acceptée", () => {
    const q = numeric({
      answer: { type: "numeric", value: 100, tolerance: { rel: 0.1 } },
    });
    expect(checkAnswer(q, "95").correct).toBe(true);
    expect(checkAnswer(q, "110").correct).toBe(true);
    expect(checkAnswer(q, "89").correct).toBe(false);
  });

  it("pas de tolérance → égalité exacte", () => {
    const q = numeric({ answer: { type: "numeric", value: 7, tolerance: {} } });
    expect(checkAnswer(q, "7").correct).toBe(true);
    expect(checkAnswer(q, "7,0").correct).toBe(true);
    expect(checkAnswer(q, "8").correct).toBe(false);
  });

  it("fraction acceptée dans la tolérance", () => {
    const q = numeric({
      answer: { type: "numeric", value: 0.8, tolerance: { abs: 0.001 } },
    });
    expect(checkAnswer(q, "4/5").correct).toBe(true);
  });
});

describe("checkAnswer — expression / pas de réponse", () => {
  it("expression non vérifiable automatiquement", () => {
    const q = numeric({
      answer: { type: "expression", accepted: ["$\\frac{1}{2}$"] },
    } as Question);
    const r = checkAnswer(q, "0.5");
    expect(r.correct).toBe(false);
    expect(r.normalizedGiven).toBe("0.5");
  });

  it("aucune réponse déclarée → incorrect", () => {
    const q = numeric({ answer: undefined } as Question);
    const r = checkAnswer(q, "10");
    expect(r.correct).toBe(false);
  });
});
