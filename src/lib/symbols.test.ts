import { describe, it, expect } from 'vitest'
import {
  getSymbol,
  getSymbols,
  listSymbols,
  getSymbolPages,
  getAdjacentSymbols,
  getTerm,
  listTerms,
  getSymbolsForFormula,
  getFormulasForSymbol,
  getSymbolRedirect,
} from '@/lib/content'

describe('getSymbol / getSymbols', () => {
  it('retourne un symbole par slug', () => {
    const s = getSymbol('somme')!
    expect(s.slug).toBe('somme')
    expect(s.id).toBe('somme')
    expect(s.name).toBe('Somme')
    expect(s.glyph).toBe('∑')
    expect(s.family).toBe('operateurs')
  })

  it('retourne un symbole par id', () => {
    expect(getSymbol('integrale')!.slug).toBe('integrale')
  })

  it('retourne undefined pour un symbole inconnu', () => {
    expect(getSymbol('n-existe-pas')).toBeUndefined()
  })

  it('listSymbols filtre par famille', () => {
    const familles = listSymbols({ family: 'analyse' }).map((s) => s.slug)
    expect(familles).toEqual(['integrale'])
  })

  it('listSymbols cherche par nom, alias, glyphe et commande', () => {
    expect(listSymbols({ text: 'somme' }).map((s) => s.slug)).toContain('somme')
    expect(listSymbols({ text: 'sigma' }).map((s) => s.slug)).toContain('somme') // alias
    expect(listSymbols({ text: '∑' }).map((s) => s.slug)).toContain('somme') // glyphe
    expect(listSymbols({ text: '\\sum' }).map((s) => s.slug)).toContain('somme') // commande
  })

  it('getSymbolRedirect renvoie undefined pour un slug canonique', () => {
    expect(getSymbolRedirect('somme')).toBeUndefined()
  })

  it('getSymbolPages renvoie les slugs canoniques', () => {
    const slugs = getSymbolPages().map((p) => p.slug)
    expect(slugs).toContain('somme')
    expect(slugs).toContain('integrale')
  })
})

describe('getAdjacentSymbols', () => {
  it('premier : pas de précédent, suivant = famille suivante', () => {
    const a = getAdjacentSymbols('somme')
    expect(a.prev).toBeUndefined()
    expect(a.next?.slug).toBe('appartient')
  })

  it('dernier : précédent = famille précédente, pas de suivant', () => {
    const b = getAdjacentSymbols('integrale')
    expect(b.next).toBeUndefined()
    expect(b.prev?.slug).toBe('pour-tout')
  })

  it('milieu : précédent et suivant définis', () => {
    const c = getAdjacentSymbols('appartient')
    expect(c.prev?.slug).toBe('somme')
    expect(c.next?.slug).toBe('ensemble-vide')
  })
})

describe('glyphe / point de code', () => {
  it('unicode correspond au point de code du glyphe pour chaque symbole', () => {
    for (const s of getSymbols()) {
      const expected = Number.parseInt(s.unicode.slice(2), 16)
      const glyphs = [...s.glyph]
      expect(glyphs).toHaveLength(1)
      expect(glyphs[0].codePointAt(0)).toBe(expected)
    }
  })
})

describe('graphe formules <-> symboles (F3)', () => {
  it('getFormulasForSymbol(somme) inclut binome-newton (utilise \\sum)', () => {
    const ids = getFormulasForSymbol('somme').map((f) => f.id)
    expect(ids).toContain('binome-newton')
  })

  it('getSymbolsForFormula(binome-newton) inclut somme', () => {
    const slugs = getSymbolsForFormula('binome-newton').map((s) => s.slug)
    expect(slugs).toContain('somme')
  })

  it('symbole sans formule liée : ensemble-vide renvoie une liste vide', () => {
    expect(getFormulasForSymbol('ensemble-vide')).toEqual([])
  })

  it('getFormulasForSymbol inconnu renvoie []', () => {
    expect(getFormulasForSymbol('n-existe-pas')).toEqual([])
  })
})

describe('termes (vocabulaire)', () => {
  it('listTerms retourne les termes avec domaine', () => {
    const terms = listTerms()
    expect(terms.length).toBeGreaterThan(0)
    const eq = getTerm('equation')!
    expect(eq.term).toBe('Équation')
    expect(eq.domain).toBe('algebra')
  })

  it('getTerm retourne undefined pour un terme inconnu', () => {
    expect(getTerm('n-existe-pas')).toBeUndefined()
  })
})