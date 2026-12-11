// Images officielles : chaque objet, rune, fragment, sort d'invocateur et sort de champion affiché a son image Data Dragon.
import { describe, expect, it } from 'vitest'
import { objets, runes, sortsInvocateur } from '../src/data'
import { catalogue } from '../src/data/guides'
import { variantes } from '../src/data/variantes'
import { arbresRunes, imageArbre, imageFragment, imageInvocateur, imageRune } from '../src/data/icones'
import { chargerProfils } from '../src/lib/analyse/profil'
import { calculerFiche } from '../src/lib/analyse/fiche'
import competences from '../src/data/generes/competences.json'
import riot from '../src/data/generes/riot.json'

const items = riot.objets as Record<string, unknown>

describe('images officielles', () => {
  it('chaque objet du catalogue a un id Riot', () => {
    for (const o of objets) {
      expect(o.riot, o.id).toMatch(/^\d+$/)
      // Hors boutique (objets transformés) : Étreinte du séraphin, Trésor des mondes.
      if (!['ange-seraphin', 'tresor-mondes'].includes(o.id)) expect(items[o.riot], `${o.id} → ${o.riot}`).toBeTruthy()
    }
  })
  it('chaque rune et chaque arbre du catalogue a son icône', () => {
    for (const r of runes) expect(imageRune(r.nom), r.nom).toMatch(/^https:\/\/ddragon\.leagueoflegends\.com\/cdn\/img\/perk-images\//)
    for (const a of ['Précision', 'Domination', 'Sorcellerie', 'Volonté', 'Inspiration']) expect(imageArbre(a), a).toBeTruthy()
    expect(arbresRunes).toHaveLength(5)
  })
  it("chaque sort d'invocateur du catalogue a son image", () => {
    for (const s of sortsInvocateur) expect(imageInvocateur(s.nom), s.nom).toMatch(/img\/spell\/Summoner/)
  })
  it('chaque champion a les images de son passif et de ses 4 sorts', () => {
    const t = competences as Record<string, { passif: { image?: string }; sorts: { image?: string }[] }>
    for (const c of catalogue) {
      expect(t[c.id].passif.image, c.id).toMatch(/\.png$/)
      for (const s of t[c.id].sorts) expect(s.image, c.id).toMatch(/\.png$/)
    }
  })
  it('toutes les pages de runes et sorts des fiches (rédigées et calculées) ont leurs images', async () => {
    const profils = await chargerProfils()
    const pages = variantes.flatMap((v) => v.runes)
    const invoc = variantes.flatMap((v) => v.sortsInvocateur)
    for (const c of catalogue)
      for (const r of c.roles) {
        if (!profils[c.id]) continue
        const f = calculerFiche(c, r.role, profils[c.id], profils)
        pages.push(...f.variante.runes)
        invoc.push(...f.variante.sortsInvocateur)
      }
    expect(pages.length).toBeGreaterThan(200)
    for (const p of pages) {
      for (const n of [p.cle, ...p.lignes, ...p.lignesSecondaires]) expect(imageRune(n), n).toBeTruthy()
      for (const f of p.fragments) expect(imageFragment(f), f).toBeTruthy()
      expect(imageArbre(p.principale), p.principale).toBeTruthy()
      expect(imageArbre(p.secondaire), p.secondaire).toBeTruthy()
    }
    for (const s of invoc) expect(imageInvocateur(s), s).toBeTruthy()
  })
})
