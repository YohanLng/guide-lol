import { describe, expect, it } from 'vitest'
import { zones } from '../src/data'
import { elementsCarte, ficheCarte, typesElementsConnus } from '../src/data/carte3d'

describe('carte 3D', () => {
  it('ids uniques et distincts des ids de zones', () => {
    const ids = elementsCarte.map((e) => e.id)
    expect(new Set(ids).size).toBe(ids.length)
    const zs = new Set(zones.map((z) => z.id))
    expect(ids.filter((i) => zs.has(i))).toEqual([])
  })
  it('chaque élément est rattaché à une zone existante et a un type connu', () => {
    for (const e of elementsCarte) {
      expect(zones.some((z) => z.id === e.zone), e.id).toBe(true)
      expect(typesElementsConnus, e.id).toContain(e.kind)
      expect(ficheCarte(e.id)?.detail, e.id).toBeTruthy()
    }
  })
  it('positions dans la carte et effectifs attendus', () => {
    for (const e of elementsCarte) for (const v of e.pos) expect(v).toBeGreaterThan(0), expect(v).toBeLessThan(14.8)
    const compte = (k: string) => elementsCarte.filter((e) => e.kind.startsWith(k)).length
    expect(compte('tour')).toBe(22)
    expect(compte('inhibiteur')).toBe(6)
    expect(compte('nexus')).toBe(2)
  })
  it('une zone est aussi une fiche valide', () => {
    expect(ficheCarte('tours')?.zone.id).toBe('tours')
    expect(ficheCarte('inconnu')).toBeUndefined()
  })
})
