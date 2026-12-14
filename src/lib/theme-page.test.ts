import { describe, it, expect } from 'vitest'
import { getThemePage } from './theme-page'

describe('getThemePage', () => {
  it('retourne undefined pour un thème inconnu', () => {
    expect(getThemePage('math', 'nonsense')).toBeUndefined()
  })

  it('retourne le thème avec ses sous-thèmes et leurs comptes', () => {
    const page = getThemePage('math', 'geometrie')
    expect(page).toBeDefined()
    expect(page!.theme.slug).toBe('geometrie')
    expect(page!.theme.title).toBe('Géométrie')
    expect(page!.subthemes.length).toBeGreaterThan(0)
    expect(page!.subthemes[0]).toHaveProperty('slug')
    expect(page!.subthemes[0]).toHaveProperty('formulaCount')
    expect(page!.subthemes[0]).toHaveProperty('exerciseCount')
  })

  it('premier thème : pas de voisin précédent', () => {
    const page = getThemePage('math', 'nombres-calcul')
    expect(page!.neighbors.prev).toBeUndefined()
    expect(page!.neighbors.next).toBeDefined()
  })

  it('dernier thème : pas de voisin suivant', () => {
    const page = getThemePage('math', 'arithmetique')
    expect(page!.neighbors.next).toBeUndefined()
    expect(page!.neighbors.prev).toBeDefined()
  })

  it('thème sans formule essentielle (kind par-coeur absent) : essentials vide', () => {
    const page = getThemePage('math', 'arithmetique')
    expect(page!.essentials).toEqual([])
  })
})
