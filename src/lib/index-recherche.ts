import { dictionnaire, objets, progression, runes, scenarios, sortsInvocateur, zones } from '../data'
import { creerEntree, type Resultat } from './recherche'
import { lien } from './router'
import { catalogue, rolesDe, variantes } from '../data/guides'
import { NIVEAUX, roleParId } from '../data/roles'

let cache: Resultat[] | null = null

export function indexRecherche(): Resultat[] {
  if (cache) return cache
  const r: Resultat[] = []
  for (const c of catalogue) {
    const roles = rolesDe(c).map((r) => roleParId[r.role].court).join(', ')
    r.push(creerEntree('Champion', c.nom, `${c.titre}${roles ? ' · ' + roles : ''}`, lien('guides', c.id), [c.titre, c.id]))
  }
  for (const v of variantes) {
    const c = catalogue.find((x) => x.id === v.champion)
    if (!c) continue
    const role = roleParId[v.role]
    const niveau = c.roles.find((x) => x.role === v.role)?.niveau
    r.push(creerEntree('Guide', `${c.nom} ${role.court.toLowerCase()}`, `Guide détaillé · ${role.nom}${niveau ? ' · ' + NIVEAUX[niveau].toLowerCase() : ''}`, lien('guides', c.id, v.role), [v.enBref, role.nom]))
    for (const m of v.matchups)
      r.push(creerEntree('Matchup', `${c.nom} contre ${m.adversaire}`, m.resume, v.role === 'mid' ? lien('guides', c.id, 'matchups', m.adversaire) : lien('guides', c.id, v.role, 'matchups', m.adversaire), [m.adversaire, ...m.dangers]))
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
