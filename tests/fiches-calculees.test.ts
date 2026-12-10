// Fiches calculées : chaque champion et chaque rôle produit une fiche complète, propre et sans nom inventé.
import { describe, expect, it } from 'vitest'
import { catalogue, varianteRedigee } from '../src/data/guides'
import { chargerProfils } from '../src/lib/analyse/profil'
import { calculerFiche } from '../src/lib/analyse/fiche'
import { CHAMPIONS_K, INVOCATEURS, OBJETS_K, PAGES, ROLES_K, SECONDAIRES } from '../src/data/connaissances'
import riot from '../src/data/generes/riot.json'

const objetsRiot = riot.objets as Record<string, { nom: string }>
const runesRiot = riot.runes as Record<string, { arbre: string; ligne: number }>
const SUSPECT = /undefined|NaN|\bnull\b|⟨|⟩|\(\)|\s{2,}| ,|\.\.(?!\.)|\s\./

describe('connaissances rédigées', () => {
  it('chaque objet existe dans Data Dragon', () => {
    for (const [code, id] of Object.entries(OBJETS_K)) expect(objetsRiot[String(id)], `${code} → ${id}`).toBeTruthy()
  })
  it('chaque rune existe, dans le bon arbre et sur des lignes distinctes', () => {
    for (const [k, p] of Object.entries(PAGES)) {
      expect(runesRiot[p.cle]?.arbre, k).toBe(p.principale)
      expect(runesRiot[p.cle].ligne).toBe(0)
      const lignes = p.lignes.map((n) => { expect(runesRiot[n]?.arbre, `${k} ${n}`).toBe(p.principale); return runesRiot[n].ligne })
      expect(new Set(lignes).size).toBe(3)
    }
    for (const [k, s] of Object.entries(SECONDAIRES)) {
      const lignes = s.lignes.map((n) => { expect(runesRiot[n]?.arbre, `${k} ${n}`).toBe(s.arbre); return runesRiot[n].ligne })
      expect(new Set(lignes).size).toBe(2)
      expect(lignes.every((x) => x > 0)).toBe(true)
    }
  })
  it('chaque entrée de rôle est valide', () => {
    for (const [cle, e] of Object.entries(ROLES_K)) {
      const [id, role] = cle.split('/')
      const c = catalogue.find((x) => x.id === id)
      expect(c, cle).toBeTruthy()
      expect(c!.roles.some((r) => r.role === role), cle).toBe(true)
      const [pageSec, obj, botte, inv] = e.split('|')
      const [p, s] = pageSec.split(' ')
      expect(PAGES[p], cle).toBeTruthy()
      expect(SECONDAIRES[s], cle).toBeTruthy()
      expect(SECONDAIRES[s].arbre, cle).not.toBe(PAGES[p].principale)
      const ids = obj.split(' ')
      expect(ids.length, cle).toBe(3)
      for (const o of ids) expect(OBJETS_K[o as keyof typeof OBJETS_K], `${cle} ${o}`).toBeTruthy()
      expect(botte === '-' || !!OBJETS_K[botte as keyof typeof OBJETS_K], cle).toBe(true)
      expect(inv.length, cle).toBe(2)
      for (const x of inv) expect(INVOCATEURS[x], cle).toBeTruthy()
    }
  })
  it('chaque champion du catalogue a une entrée de connaissances', () => {
    const manquants = catalogue.filter((c) => !CHAMPIONS_K[c.id] && !['locke', 'zaahen', 'yunara', 'shyvana', 'fizz', 'ahri', 'yone', 'lux', 'gwen'].includes(c.id)).map((c) => c.id)
    expect(manquants).toEqual([])
  })
})

describe('fiches calculées', () => {
  it('toutes les paires champion/rôle produisent une fiche complète et propre', async () => {
    const profils = await chargerProfils()
    let n = 0
    const pauvres: string[] = []
    for (const c of catalogue)
      for (const r of c.roles) {
        const f = calculerFiche(c, r.role, profils[c.id], profils)
        const v = f.variante
        n++
        expect(f.base.forces.length, c.id).toBeGreaterThan(0)
        expect(f.base.faiblesses.length, c.id).toBeGreaterThan(0)
        expect(v.phases.length).toBe(3)
        for (const ph of v.phases) if (ph.conseils.length < 2) pauvres.push(`${c.id}/${r.role} ${ph.phase}`)
        if (v.erreursFrequentes!.length < 3) pauvres.push(`${c.id}/${r.role} erreurs`)
        if (v.exercices!.length < 3) pauvres.push(`${c.id}/${r.role} exercices`)
        const textes = [
          f.base.pitch, ...f.base.forces, ...f.base.faiblesses, ...Object.values(f.base.conseilsSorts ?? {}), v.enBref, v.ordreCompetences,
          ...v.objectifsDebut, ...v.phases.flatMap((p) => [p.objectif, ...p.conseils]), ...(v.combos ?? []).flatMap((k) => [k.touches, k.quand]),
          ...v.erreursFrequentes!, ...v.exercices!, ...v.runes.flatMap((x) => [x.pourquoi, ...x.lignes, ...x.lignesSecondaires]), ...v.builds.map((b) => b.quand),
          ...v.sortsInvocateur,
        ]
        for (const t of textes) expect(t, `${c.id}/${r.role} : ${t}`).not.toMatch(SUSPECT)
        for (const b of v.builds) for (const id of [...b.objetsDepart, ...b.objetsCoeur, ...b.situationnels, ...(b.bottes ? [b.bottes] : [])]) expect(objetsRiot[id], `${c.id} ${id}`).toBeTruthy()
        if (!['locke', 'zaahen', 'yunara', 'shyvana'].includes(c.id) && !varianteRedigee(c.id, r.role)) expect(v.runes.length, `${c.id}/${r.role}`).toBe(1)
      }
    expect(pauvres).toEqual([])
    expect(n).toBeGreaterThan(240)
  })
  it('deux champions du même rôle n’ont pas la même fiche', async () => {
    const profils = await chargerProfils()
    const a = calculerFiche(catalogue.find((c) => c.id === 'garen')!, 'top', profils.garen, profils)
    const b = calculerFiche(catalogue.find((c) => c.id === 'teemo')!, 'top', profils.teemo, profils)
    const communs = a.variante.phases.flatMap((p) => p.conseils).filter((x) => b.variante.phases.flatMap((p) => p.conseils).includes(x))
    expect(communs.length).toBeLessThanOrEqual(1)
  })
})
