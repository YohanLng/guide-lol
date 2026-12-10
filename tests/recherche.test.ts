import { describe, expect, it } from 'vitest'
import { chercher, creerEntree } from '../src/lib/recherche'
import { normaliser } from '../src/lib/texte'

const index = [
  creerEntree('Champion', 'Fizz', 'Assassin AP', '#/guides/fizz', ['Farceur']),
  creerEntree('Terme', 'Freeze', 'Farm et vagues', '#/dictionnaire/freeze', ['Geler la vague près de sa tour']),
  creerEntree('Objet', 'Sablier de Zhonya', 'Mage', '#/catalogue/sablier-zhonya', ['Stase']),
]

describe('recherche', () => {
  it('ignore accents et majuscules', () => {
    expect(normaliser('Électrocution  Été')).toBe('electrocution ete')
    expect(chercher(index, 'ZHONYA')[0].titre).toBe('Sablier de Zhonya')
  })
  it('exige tous les mots', () => {
    expect(chercher(index, 'geler tour')).toHaveLength(1)
    expect(chercher(index, 'geler fizz')).toHaveLength(0)
  })
  it('classe le titre avant le corps', () => {
    const idx = [...index, creerEntree('Terme', 'Vague', 'x', '#', ['freeze'])]
    expect(chercher(idx, 'freeze')[0].titre).toBe('Freeze')
  })
  it('requête vide', () => expect(chercher(index, '  ')).toEqual([]))
})
