import { describe, expect, it } from 'vitest'
import data from '../src/data/generes/profils.json'
import { catalogue, championsDuRole } from '../src/data/guides'
import { ROLES } from '../src/data/roles'
import { corriger, type Profils } from '../src/lib/analyse/profil'
import { calculerMatchup } from '../src/lib/analyse/matchup'

const P = corriger((data as unknown as { profils: Profils }).profils)
const ch = (id: string) => ({ id, nom: catalogue.find((c) => c.id === id)!.nom, p: P[id] })
const textes = (m: ReturnType<typeof calculerMatchup>) => [m.resume, m.niveaux1a5, ...m.conseils.map((c) => c.texte)]

describe('matchups calculés', () => {
  it('chaque champion du catalogue a un profil de kit complet', () => {
    for (const c of catalogue) {
      expect(P[c.id], c.id).toBeDefined()
      expect(P[c.id].sorts.map((s) => s.touche)).toEqual(['A', 'Z', 'E', 'R'])
    }
  })

  it('toutes les paires de chaque rôle se calculent sans trou ni marque restante', () => {
    let n = 0
    for (const r of ROLES) {
      const liste = championsDuRole(r.id)
      for (const a of liste)
        for (const b of liste) {
          if (a.id === b.id) continue
          const m = calculerMatchup(ch(a.id), ch(b.id), r.id)
          for (const t of textes(m)) {
            expect(t, `${a.id}/${b.id}`).not.toMatch(/undefined|NaN|⟨|⟩|\(\)|\s\s|null/)
          }
          expect(m.conseils.length, `${a.id}/${b.id}`).toBeGreaterThanOrEqual(2)
          n++
        }
    }
    expect(n).toBeGreaterThan(10000)
  })

  it('face au même adversaire, deux champions reçoivent des conseils différents', () => {
    const ahri = textes(calculerMatchup(ch('ahri'), ch('yone'), 'mid'))
    const fizz = textes(calculerMatchup(ch('fizz'), ch('yone'), 'mid'))
    const communs = ahri.filter((t) => fizz.includes(t))
    expect(communs.length).toBeLessThanOrEqual(1)
    // chaque conseil cite au moins un de tes sorts ou une de tes statistiques
    expect(ahri.some((t) => t.includes('Charme'))).toBe(true)
    expect(fizz.some((t) => t.includes('Joueur/Filou'))).toBe(true)
  })

  it('sur tout un rôle, les conseils propres à une paire dominent', () => {
    const mid = championsDuRole('mid')
    const cible = ch('yone')
    const vus = new Map<string, number>()
    for (const a of mid) {
      if (a.id === 'yone') continue
      for (const t of calculerMatchup(ch(a.id), cible, 'mid').conseils.map((c) => c.texte)) vus.set(t, (vus.get(t) ?? 0) + 1)
    }
    const total = [...vus.values()].reduce((x, y) => x + y, 0)
    const repetes = [...vus.values()].filter((v) => v > 3).reduce((x, y) => x + y, 0)
    expect(repetes / total).toBeLessThan(0.25)
  })

  it('accord au féminin', () => {
    const m = calculerMatchup(ch('yone'), ch('ahri'), 'mid')
    expect(textes(m).join(' ')).toMatch(/Laisse-la|elle /)
    expect(textes(m).join(' ')).not.toMatch(/Laisse-le/)
  })
})
