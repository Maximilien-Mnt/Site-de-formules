import { describe, it, expect } from 'vitest';
// Test de debug : on réimplémente readCommand localement pour voir ce qui se passe
import katex from 'katex';

describe('debug readCommand', () => {
  it('test regex', () => {
    const s = '\\sqrt{2}';
    const m = s.match(/^[\\][a-zA-Z]+/);
    console.log('match sqrt:', m);
    const s2 = '\\frac{1}{2}';
    const m2 = s2.match(/^[\\][a-zA-Z]+/);
    console.log('match frac:', m2);
    expect(true).toBe(true);
  });

  it('katex sqrt', () => {
    const html = katex.renderToString('\\sqrt{2}', {
      displayMode: false, throwOnError: true, trust: false, strict: 'error',
      macros: { '\\sqrt': '\\sqrt{#1}' },
    });
    console.log('katex sqrt html length:', html.length);
    expect(html.length).toBeGreaterThan(0);
  });
});
