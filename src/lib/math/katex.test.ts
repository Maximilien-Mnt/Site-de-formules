import { describe, it, expect } from 'vitest';
import katex from 'katex';

const VALID: string[] = [
  // Algèbre de base
  'x^{2} + y^{2} = z^{2}',
  'a^{2} + b^{2} = c^{2}',
  'c = \\sqrt{a^{2} + b^{2}}',
  'x = \\frac{-b \\pm \\sqrt{b^{2} - 4ac}}{2a}',
  '(a + b)^{2} = a^{2} + 2ab + b^{2}',
  'x_{i}',
  'x_{1} + x_{2} + \\dots + x_{n}',
  // Ensembles et logique
  '\\R', '\\N', '\\Z', '\\Q', '\\C',
  'x \\in \\R',
  'A \\subset B',
  '\\forall x \\in \\N',
  '\\exists y \\in \\R',
  // Calcul
  '\\int_{a}^{b} f(x) \\, \\dd x',
  '\\frac{\\dd}{\\dd x} \\left( x^{2} \\right)',
  '\\sum_{i=1}^{n} i',
  '\\lim_{x \\to 0} \\frac{\\sin x}{x}',
  '\\frac{\\partial f}{\\partial x}',
  // Trigonométrie
  '\\sin^{2} \\theta + \\cos^{2} \\theta = 1',
  '\\tan \\theta = \\frac{\\sin \\theta}{\\cos \\theta}',
  // Statistiques / probabilités
  '\\bar{x} = \\frac{1}{n} \\sum_{i=1}^{n} x_{i}',
  'P(A \\mid B)',
  '\\mu \\pm \\sigma',
  // Géométrie
  '\\angle ABC = 90^{\\circ}',
  '\\triangle ABC',
  '\\| \\mathbf{v} \\|',
  '\\overrightarrow{AB}',
  // Nombre et écriture
  '3{,}14',
  '10\\,000',
  '2 \\times 3 = 6',
  '\\infty',
  '\\approx', '\\equiv', '\\propto',
  '\\alpha', '\\beta', '\\gamma', '\\delta', '\\omega',
  'n!',
  '\\binom{n}{k}',
];

// Macros communes déclarées (trust: false les exige).
const MACROS = {
  '\\R': '\\mathbb{R}',
  '\\N': '\\mathbb{N}',
  '\\Z': '\\mathbb{Z}',
  '\\Q': '\\mathbb{Q}',
  '\\C': '\\mathbb{C}',
  '\\abs': '\\left|{#1}\\right|',
  '\\norm': '\\left\\|{#1}\\right\\|',
  '\\vect': '\\overrightarrow{#1}',
  '\\dd': '\\mathrm{d}',
  '\\deg': '^{\\circ}',
};

const KATEX_BASE = {
  throwOnError: true,
  trust: false,
  strict: 'error' as const,
  macros: MACROS,
};

describe('katex compilation (40 expressions)', () => {
  it.each(VALID)('compile %s', (latex) => {
    const html = katex.renderToString(latex, {
      displayMode: false,
      ...KATEX_BASE,
    });
    expect(typeof html).toBe('string');
    expect(html.length).toBeGreaterThan(0);
  });

  it('compile en display mode', () => {
    const html = katex.renderToString('E = m c^{2}', {
      displayMode: true,
      ...KATEX_BASE,
    });
    expect(html).toContain('katex-display');
  });

  it('compile les macros communes', () => {
    const html = katex.renderToString('\\abs{x} + \\norm{\\mathbf{v}} + \\vect{u}', {
      displayMode: false,
      throwOnError: true,
      trust: false,
      strict: 'error',
      macros: {
        '\\abs': '\\left|{#1}\\right|',
        '\\norm': '\\left\\|{#1}\\right\\|',
        '\\vect': '\\overrightarrow{#1}',
      },
    });
    expect(html.length).toBeGreaterThan(0);
  });
});

describe('katex fallback en cas d\'erreur', () => {
  it('throwOnError: true lance sur une expression invalide', () => {
    expect(() => {
      katex.renderToString('\\undefinedcmd{', {
        displayMode: false,
        throwOnError: true,
        trust: false,
        strict: 'error',
      });
    }).toThrow();
  });

  it('throwOnError: false ne lance pas et produit un katex-error', () => {
    const html = katex.renderToString('\\undefinedcmd{', {
      displayMode: false,
      throwOnError: false,
      trust: false,
      strict: 'error',
    });
    expect(html).toContain('katex-error');
  });
});
