import { describe, it, expect } from 'vitest'
import { parseQuery, serializeQuery, roundTrip } from './query'

describe('parseQuery / serializeQuery', () => {
  it('état par défaut pour une query vide', () => {
    const q = parseQuery(new URLSearchParams(''), 'math')
    expect(q.sort).toBe('rank')
    expect(q.theme).toEqual([])
    expect(q.level).toBeNull()
    expect(q.difficulty).toEqual([])
    expect(q.type).toEqual([])
    expect(q.tags).toEqual([])
  })

  it('ignore les slugs de thème inconnus', () => {
    const q = parseQuery(new URLSearchParams('theme=nonsense,nombres-calcul'), 'math')
    expect(q.theme).toEqual(['nombres-calcul'])
  })

  it('ignore le sous-thème hors thème', () => {
    const q = parseQuery(new URLSearchParams('theme=nombres-calcul&subtheme=nonsense,fractions'), 'math')
    expect(q.subtheme).toEqual(['fractions'])
  })

  it('ignore les valeurs de tri invalides', () => {
    const q = parseQuery(new URLSearchParams('sort=inconnu'), 'math')
    expect(q.sort).toBe('rank')
  })

  it('filtre le type par-coeur / a-retrouver', () => {
    const q = parseQuery(new URLSearchParams('type=par-coeur&type=invalide'), 'math')
    expect(q.type).toEqual(['par-coeur'])
  })

  it('round-trip préserve l\'état', () => {
    const params = new URLSearchParams(
      'q=sin&theme=nombres-calcul&subtheme=fractions&level=3-5&difficulty=2,4&type=par-coeur&tags=cercle&exercises=1&mastery=mastered&sort=theme',
    )
    expect(roundTrip(params, 'math')).toBe(true)
    const parsed = parseQuery(params, 'math')
    const again = parseQuery(new URLSearchParams(serializeQuery(parsed)), 'math')
    expect(again).toEqual(parsed)
  })

  it('ne sérialise pas les valeurs par défaut', () => {
    const q = parseQuery(new URLSearchParams(''), 'math')
    expect(serializeQuery(q)).toBe('')
  })
})
