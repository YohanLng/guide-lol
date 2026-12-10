import { describe, expect, it } from 'vitest'
import { champions, dictionnaire, objets, progression, scenarios, zones } from '../src/data'

const uniques = (l: string[]) => new Set(l).size === l.length

describe('intégrité des données', () => {
  it('ids uniques', () => {
    expect(uniques(objets.map((o) => o.id))).toBe(true)
    expect(uniques(dictionnaire.map((t) => t.id))).toBe(true)
    expect(uniques(progression.map((e) => e.id))).toBe(true)
    expect(uniques(scenarios.map((s) => s.id))).toBe(true)
    expect(uniques(zones.map((z) => z.id))).toBe(true)
    expect(uniques(progression.flatMap((e) => e.exercices.map((x) => x.id)))).toBe(true)
  })
  it('les builds pointent vers des objets existants', () => {
    const ids = new Set(objets.map((o) => o.id))
    for (const c of champions)
      for (const b of c.builds)
        for (const id of [...b.objetsDepart, ...b.objetsCoeur, b.bottes, ...b.situationnels]) expect(ids.has(id), `${c.id}: ${id}`).toBe(true)
  })
  it('les renvois du dictionnaire et des étapes existent', () => {
    const ids = new Set(dictionnaire.map((t) => t.id))
    for (const t of dictionnaire) for (const v of t.voirAussi ?? []) expect(ids.has(v), `${t.id} -> ${v}`).toBe(true)
    for (const e of progression) for (const v of e.termes ?? []) expect(ids.has(v), `${e.id} -> ${v}`).toBe(true)
  })
  it('chaque scénario a une seule bonne réponse', () => {
    for (const s of scenarios) expect(s.options.filter((o) => o.correct)).toHaveLength(1)
  })
  it('V1 : 3 champions avec sorts complets et matchups', () => {
    expect(champions.map((c) => c.id)).toEqual(['fizz', 'yone', 'ahri'])
    for (const c of champions) {
      expect(c.sorts.map((s) => s.touche)).toEqual(['P', 'A', 'Z', 'E', 'R'])
      expect(c.matchups.length).toBeGreaterThanOrEqual(6)
    }
  })
  it('toutes les zones du SVG ont une fiche', () => {
    const attendues = ['voie-top', 'voie-mid', 'voie-bot', 'base-bleue', 'base-rouge', 'tours', 'inhibiteurs', 'nexus', 'riviere', 'carapateur', 'fosse-baron', 'fosse-dragon', 'buff-bleu', 'buff-rouge', 'jungle', 'larves', 'heraut', 'brousses']
    expect(zones.map((z) => z.id).sort()).toEqual(attendues.sort())
  })
})

import { runes, sortsInvocateur } from '../src/data'
describe('runes et sorts des guides', () => {
  it('chaque rune citée dans un guide existe dans le catalogue', () => {
    const noms = new Set(runes.map((r) => r.nom))
    for (const c of champions)
      for (const p of c.runes) for (const n of [p.cle, ...p.lignes, ...p.lignesSecondaires]) expect(noms.has(n), `${c.id}: ${n}`).toBe(true)
  })
  it('chaque sort d’invocateur cité existe', () => {
    const noms = new Set(sortsInvocateur.map((s) => s.nom))
    for (const c of champions) for (const s of c.sortsInvocateur) expect(noms.has(s), `${c.id}: ${s}`).toBe(true)
  })
})
