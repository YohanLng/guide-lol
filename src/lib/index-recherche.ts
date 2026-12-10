import { champions, dictionnaire, objets, progression, runes, scenarios, sortsInvocateur, zones } from '../data'
import { creerEntree, type Resultat } from './recherche'
import { lien } from './router'

let cache: Resultat[] | null = null

export function indexRecherche(): Resultat[] {
  if (cache) return cache
  const r: Resultat[] = []
  for (const c of champions) {
    r.push(creerEntree('Champion', c.nom, `${c.role} · guide mid`, lien('guides', c.id), [c.titre, c.pitch, ...c.sorts.map((s) => s.nom)]))
    for (const m of c.matchups)
      r.push(creerEntree('Matchup', `${c.nom} contre ${m.adversaire}`, m.resume, lien('guides', c.id, 'matchups', m.adversaire), [m.adversaire, ...m.dangers]))
  }
  for (const t of dictionnaire) r.push(creerEntree('Terme', t.terme, t.categorie, lien('dictionnaire', t.id), [t.definition]))
  for (const o of objets) r.push(creerEntree('Objet', o.nom, `${o.categorie} · ${o.cout} or`, lien('catalogue', o.id), [o.effet, o.pourQui]))
  for (const x of runes) r.push(creerEntree('Rune', x.nom, `${x.arbre} · ${x.rang}`, lien('catalogue', 'runes'), [x.effet]))
  for (const x of sortsInvocateur) r.push(creerEntree('Sort', x.nom, "Sort d'invocateur", lien('catalogue', 'sorts'), [x.effet, x.quand]))
  for (const z of zones) r.push(creerEntree('Zone', z.nom, z.type, lien('carte', z.id), [z.description]))
  for (const e of progression) r.push(creerEntree('Étape', e.titre, `Parcours · ${e.niveau}`, lien('progression', e.id), [e.objectif]))
  for (const s of scenarios) r.push(creerEntree('Scénario', s.titre, 'Scénario de macro', lien('progression', 'macro', s.id), [s.situation]))
  cache = r
  return r
}
