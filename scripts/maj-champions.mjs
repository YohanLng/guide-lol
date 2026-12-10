// Met à jour la liste des champions (Data Dragon, officiel Riot) et leurs rôles (Meraki Analytics).
// Usage : node scripts/maj-champions.mjs [version-data-dragon]   (sans argument : dernière version)
// Écrit src/data/generes/roster.json (léger, chargé partout) et competences.json (chargé à la demande).
import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'

const lire = (url) => JSON.parse(execFileSync('curl', ['-sfL', '--max-time', '180', url], { maxBuffer: 64 << 20 }).toString())
const DD = 'https://ddragon.leagueoflegends.com'
const version = process.argv[2] ?? lire(`${DD}/api/versions.json`)[0]
const [maj, min] = version.split('.')
// Data Dragon numérote 16.x ce que Riot affiche « patch 26.x » depuis 2026.
const patchRiot = `${Number(maj) + 10}.${min}`
console.log(`Data Dragon ${version} (patch ${patchRiot})`)

const base = lire(`${DD}/cdn/${version}/data/fr_FR/champion.json`).data
const complet = lire(`${DD}/cdn/${version}/data/fr_FR/championFull.json`).data
const taux = lire('https://cdn.merakianalytics.com/riot/lol/resources/latest/en-US/championrates.json')
const meraki = lire('https://cdn.merakianalytics.com/riot/lol/resources/latest/en-US/champions.json')
const positionsParCle = Object.fromEntries(Object.values(meraki).map((c) => [String(c.id), c.positions ?? []]))

const ROLE = { TOP: 'top', JUNGLE: 'jungle', MIDDLE: 'mid', BOTTOM: 'bot', UTILITY: 'support', SUPPORT: 'support' }
const ORDRE = ['top', 'jungle', 'mid', 'bot', 'support']
const propre = (html = '') => html.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()

const roster = []
const competences = {}
for (const riot of Object.keys(base).sort((a, b) => base[a].name.localeCompare(base[b].name, 'fr'))) {
  const c = base[riot]
  const id = riot.toLowerCase()
  const t = taux.data[c.key] ?? {}
  const joues = Object.entries(t).filter(([, v]) => v.playRate > 0).map(([r, v]) => ({ role: ROLE[r], taux: v.playRate })).sort((a, b) => b.taux - a.taux)
  const roles = joues.map((r, i) => ({ role: r.role, niveau: i === 0 ? 'principal' : 'secondaire', taux: r.taux }))
  for (const p of positionsParCle[c.key] ?? []) {
    const r = ROLE[p]
    if (r && !roles.some((x) => x.role === r)) roles.push({ role: r, niveau: 'niche' })
  }
  roster.push({ id, riot, cle: c.key, nom: c.name, titre: c.title, classes: c.tags, difficulteRiot: c.info?.difficulty ?? null, roles })
  const f = complet[riot]
  competences[id] = {
    resume: propre(f.blurb),
    passif: { nom: f.passive.name, description: propre(f.passive.description) },
    sorts: f.spells.map((s) => ({ nom: s.name, description: propre(s.description), recharge: s.cooldownBurn })),
  }
}
const meta = { version, patch: patchRiot, roles: { source: 'Meraki Analytics', patch: `${Number(taux.patch.split('.')[0]) + 10}.${taux.patch.split('.')[1]}` }, ordre: ORDRE }
writeFileSync('src/data/generes/roster.json', JSON.stringify({ meta, champions: roster }) + '\n')
writeFileSync('src/data/generes/competences.json', JSON.stringify(competences) + '\n')
console.log(`${roster.length} champions, ${roster.filter((c) => !c.roles.length).length} sans rôle documenté`)
