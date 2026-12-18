import { describe, it, expect } from 'vitest';
import { latexToSpokenFr } from './spoken';

describe('latexToSpokenFr', () => {
  it('lettres grecques', () => {
    expect(latexToSpokenFr('\\alpha')).toBe('alpha');
    expect(latexToSpokenFr('\\pi')).toBe('pi');
    expect(latexToSpokenFr('\\omega')).toBe('oméga');
    expect(latexToSpokenFr('\\Sigma')).toBe('Sigma');
  });

  it('comparaisons', () => {
    expect(latexToSpokenFr('\\leq')).toBe('inférieur ou égal à');
    expect(latexToSpokenFr('\\geq')).toBe('supérieur ou égal à');
    expect(latexToSpokenFr('\\neq')).toBe('différent de');
    expect(latexToSpokenFr('\\approx')).toBe('approximativement égal à');
  });

  it('plus ou moins, fois, divisé par, infini', () => {
    expect(latexToSpokenFr('\\pm')).toBe('plus ou moins');
    expect(latexToSpokenFr('\\times')).toBe('fois');
    expect(latexToSpokenFr('\\div')).toBe('divisé par');
    expect(latexToSpokenFr('\\infty')).toBe('l\'infini');
  });

  it('ensembles', () => {
    expect(latexToSpokenFr('\\R')).toBe("l'ensemble des réels");
    expect(latexToSpokenFr('\\N')).toBe("l'ensemble des entiers naturels");
    expect(latexToSpokenFr('\\Z')).toBe("l'ensemble des entiers relatifs");
    expect(latexToSpokenFr('\\Q')).toBe("l'ensemble des rationnels");
    expect(latexToSpokenFr('\\C')).toBe("l'ensemble des complexes");
  });

  it('fractions', () => {
    expect(latexToSpokenFr('\\frac{1}{2}')).toBe('1 sur 2');
    expect(latexToSpokenFr('\\frac{a}{b}')).toBe('a sur b');
  });

  it('racines', () => {
    expect(latexToSpokenFr('\\sqrt{2}')).toBe('racine carrée de 2');
    expect(latexToSpokenFr('\\sqrt{x}')).toBe('racine carrée de x');
    expect(latexToSpokenFr('\\sqrt[3]{x}')).toBe('racine 3ième de x');
  });

  it('somme', () => {
    expect(latexToSpokenFr('\\sum_{i=1}^{n}')).toBe('somme de i allant de 1 jusqu\'à n');
    expect(latexToSpokenFr('\\sum_{i=0}^{100}')).toBe('somme de i allant de 0 jusqu\'à 100');
  });

  it('intégrale', () => {
    expect(latexToSpokenFr('\\int_{a}^{b}')).toBe('intégrale de a à b');
    expect(latexToSpokenFr('\\int_{0}^{1}')).toBe('intégrale de 0 à 1');
  });

  it('valeur absolue', () => {
    expect(latexToSpokenFr('\\abs{x}')).toBe('valeur absolue de x');
    expect(latexToSpokenFr('|x|')).toBe('valeur absolue de x');
  });

  it('puissances et indices', () => {
    expect(latexToSpokenFr('x^{2}')).toBe('x au carré');
    expect(latexToSpokenFr('x^{3}')).toBe('x au cube');
    expect(latexToSpokenFr('x^{n}')).toBe('x puissance n');
    expect(latexToSpokenFr('x_{i}')).toBe('x indice i');
  });

  it('macros dd et deg', () => {
    expect(latexToSpokenFr('\\dd')).toBe('d');
    expect(latexToSpokenFr('\\deg')).toBe('degré');
  });

  it('retourne null pour l\'inconnu', () => {
    expect(latexToSpokenFr('')).toBeNull();
    expect(latexToSpokenFr('\\sin(x)')).toBeNull();
    expect(latexToSpokenFr('\\frac{1}{2} + \\frac{1}{3}')).toBeNull();
    expect(latexToSpokenFr('x + y')).toBeNull();
    expect(latexToSpokenFr('\\sum_{i=1}^{n} i')).toBeNull();
  });
});
