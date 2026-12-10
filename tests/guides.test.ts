import { describe, expect, it } from 'vitest'
import { objets, runes, sortsInvocateur } from '../src/data'
import {
  analyserGuide, catalogue, championParId, championsDuRole, cleMatchup, couvertureGuides, filtrerParNom, groupesMatchups, lireCleMatchup,
  metaCatalogue, rolePrincipal, variantes,
} from '../src/data/guides'
import { ROLES } from '../src/data/roles'
import competences from '../src/data/generes/competences.json'

describe('catalogue officiel', () => {
  it('liste complète Data Dragon, ids uniques', () => {
    expect(catalogue.length).toBeGreaterThanOrEqual(170)
    expect(new Set(catalogue.map((c) => c.id)).size).toBe(catalogue.length)
    expect(metaCatalogue.patch).toBe('26.24')
  })
  it('chaque champion a des sorts officiels (fiche de base)', () => {
    const t = competences as Record<string, { sorts: unknown[] }>
    for (const c of catalogue) expect(t[c.id]?.sorts.length, c.id).toBe(4)
  })
  it('les cinq catégories sont peuplées', () => {
    for (const r of ROLES) expect(championsDuRole(r.id).length, r.id).toBeGreaterThan(15)
  })
  it('un seul rôle principal par champion', () => {
    for (const c of catalogue) expect(c.roles.filter((r) => r.niveau === 'principal').length, c.id).toBeLessThanOrEqual(1)
  })
  it('rôles attendus pour les exemples', () => {
    const roles = (id: string) => championParId(id)!.roles.map((r) => r.role).sort()
    expect(roles('lux')).toEqual(['mid', 'support'])
    expect(roles('gwen')).toEqual(['jungle', 'top'])
    expect(rolePrincipal(championParId('fizz')!)).toBe('mid')
    expect(rolePrincipal(championParId('ahri')!)).toBe('mid')
  })
  it('recherche par nom tolérante', () => {
    expect(filtrerParNom(catalogue, 'kai sa').map((c) => c.nom)).toContain('Kai’Sa'.replace('’', "'"))
    expect(filtrerParNom(catalogue, 'LUX').map((c) => c.id)).toContain('lux')
    expect(filtrerParNom(catalogue, 'zzzz')).toHaveLength(0)
  })
})

describe('variantes rédigées', () => {
  const objetsIds = new Set(objets.map((o) => o.id))
  const runesNoms = new Set(runes.map((r) => r.nom))
  const sorts = new Set(sortsInvocateur.map((s) => s.nom))
  it('variantes attendues', () => {
    const ids = variantes.map((v) => `${v.champion}/${v.role}`).sort()
    expect(ids).toEqual(['ahri/mid', 'fizz/mid', 'gwen/jungle', 'gwen/top', 'lux/mid', 'lux/support', 'yone/mid', 'yone/top'])
  })
  it('chaque variante vise un rôle documenté du champion', () => {
    for (const v of variantes) expect(championParId(v.champion)?.roles.some((r) => r.role === v.role), `${v.champion}/${v.role}`).toBe(true)
  })
  it('objets, runes et sorts cités existent', () => {
    for (const v of variantes) {
      for (const b of v.builds) for (const id of [...b.objetsDepart, ...b.objetsCoeur, b.bottes, ...b.situationnels]) expect(objetsIds.has(id), `${v.champion}/${v.role}: ${id}`).toBe(true)
      for (const p of v.runes) for (const n of [p.cle, ...p.lignes, ...p.lignesSecondaires]) expect(runesNoms.has(n), `${v.champion}/${v.role}: ${n}`).toBe(true)
      for (const s of v.sortsInvocateur) expect(sorts.has(s), `${v.champion}/${v.role}: ${s}`).toBe(true)
    }
  })
  it('chaque variante cite ses sources, sans statistique inventée', () => {
    for (const v of variantes) {
      expect(v.sources.length).toBeGreaterThan(0)
      for (const s of v.sources) if (s.type === 'analyse') expect(s.echantillon).toBeUndefined()
    }
  })
  it('jungle : Châtiment ; support : objet de support', () => {
    const v = (c: string, r: string) => variantes.find((x) => x.champion === c && x.role === r)!
    expect(v('gwen', 'jungle').sortsInvocateur).toContain('Châtiment')
    expect(v('lux', 'support').builds[0].objetsDepart).toContain('tresor-mondes')
  })
})

describe('matchups', () => {
  it('les analyses V1 restent rattachées', () => {
    const fizz = championParId('fizz')!
    const e = groupesMatchups(fizz, 'mid')[0].entrees
    expect(e.filter((x) => x.statut === 'analyse').length).toBe(13)
    expect(e.find((x) => x.adversaire.id === 'zed')?.statut).toBe('analyse')
  })
  it('bot et support : carry et support adverses séparés', () => {
    const lux = championParId('lux')!
    const g = groupesMatchups(lux, 'support')
    expect(g.map((x) => x.id)).toEqual(['support', 'carry'])
    expect(g[1].entrees.every((e) => e.role === 'bot')).toBe(true)
  })
  it('sens inverse proposé quand il existe', () => {
    const lux = championParId('lux')!
    const e = groupesMatchups(lux, 'mid')[0].entrees.find((x) => x.adversaire.id === 'fizz')!
    expect(e.statut).toBe('a-documenter')
    expect(e.inverse?.variante.champion).toBe('fizz')
  })
  it('jamais de statistique sans source', () => {
    const cv = couvertureGuides()
    expect(cv.statistiques).toBe(0)
    expect(cv.analyses).toBe(39)
    expect(cv.aDocumenter).toBeGreaterThan(1000)
  })
})

describe('adresses et favoris', () => {
  it('anciennes adresses : onglet sans rôle', () => {
    expect(analyserGuide(['matchups', 'Zed'])).toEqual({ onglet: 'matchups', cible: ['Zed'] })
    expect(analyserGuide([])).toEqual({ onglet: undefined, cible: [] })
  })
  it('variantes : rôle puis onglet', () => {
    expect(analyserGuide(['support', 'matchups', 'bot', 'Ezreal'])).toEqual({ role: 'support', onglet: 'matchups', cible: ['bot', 'Ezreal'] })
    expect(analyserGuide(['jungle'])).toEqual({ role: 'jungle', onglet: undefined, cible: [] })
  })
  it('clé de matchup mid identique à la V1', () => {
    expect(cleMatchup('fizz', 'mid', 'Zed')).toBe('matchup:fizz/zed')
    expect(lireCleMatchup('fizz/zed')).toEqual({ champion: 'fizz', role: 'mid', roleAdv: 'mid', adversaire: 'zed' })
  })
  it('clés des autres rôles, aller-retour', () => {
    const k1 = cleMatchup('gwen', 'top', 'Aatrox')
    expect(lireCleMatchup(k1.slice(8))).toMatchObject({ champion: 'gwen', role: 'top', adversaire: 'aatrox' })
    const k2 = cleMatchup('lux', 'support', 'Ezreal', 'bot')
    expect(k2).toBe('matchup:lux/support/bot/ezreal')
    expect(lireCleMatchup(k2.slice(8))).toEqual({ champion: 'lux', role: 'support', roleAdv: 'bot', adversaire: 'ezreal' })
  })
})
