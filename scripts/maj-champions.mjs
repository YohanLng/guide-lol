// Met à jour la liste des champions (Data Dragon, officiel Riot) et leurs rôles (Meraki Analytics).
// Usage : node scripts/maj-champions.mjs [version-data-dragon]   (sans argument : dernière version)
// Écrit src/data/generes/roster.json (léger, chargé partout), competences.json et profils.json (chargés à la demande)
// riot.json (noms officiels des objets et des runes, pour vérifier les builds rédigés)
// et icones.json (icônes officielles : arbres et runes, fragments, sorts d'invocateur), chargé partout.
import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { construireProfils } from './profils.mjs'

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
    passif: { nom: f.passive.name, description: propre(f.passive.description), image: f.passive.image.full },
    sorts: f.spells.map((s) => ({ nom: s.name, description: propre(s.description), recharge: s.cooldownBurn, image: s.image.full })),
  }
}
const meta = { version, patch: patchRiot, roles: { source: 'Meraki Analytics', patch: `${Number(taux.patch.split('.')[0]) + 10}.${taux.patch.split('.')[1]}` }, ordre: ORDRE }
writeFileSync('src/data/generes/roster.json', JSON.stringify({ meta, champions: roster }) + '\n')
writeFileSync('src/data/generes/competences.json', JSON.stringify(competences) + '\n')
console.log(`${roster.length} champions, ${roster.filter((c) => !c.roles.length).length} sans rôle documenté`)

// ---------- profils de kit (fiches et matchups calculés) ----------
const completEn = lire(`${DD}/cdn/${version}/data/en_US/championFull.json`).data
const { profils, inconnus } = construireProfils({ complet, completEn, meraki, version })
writeFileSync('src/data/generes/profils.json', JSON.stringify({ meta: { version, patch: patchRiot }, profils }) + '\n')
console.log(`${Object.keys(profils).length} profils ; sorts lus depuis la description Riot (absents de Meraki) : ${inconnus.join(', ') || 'aucun'}`)

// ---------- objets et runes officiels (fr_FR) ----------
const items = lire(`${DD}/cdn/${version}/data/fr_FR/item.json`).data
const objets = {}
for (const [id, o] of Object.entries(items)) {
  if (!o.maps?.['11'] || !o.gold?.purchasable || o.requiredChampion || o.inStore === false || Number(id) >= 200000) continue
  if (Object.values(objets).some((x) => x.nom === o.name)) continue
  objets[id] = { nom: o.name, cout: o.gold.total, resume: propre(o.plaintext || '') }
}
const arbres = lire(`${DD}/cdn/${version}/data/fr_FR/runesReforged.json`)
const runes = {}
for (const a of arbres)
  a.slots.forEach((s, i) => s.runes.forEach((r) => (runes[r.name] = { arbre: a.name, ligne: i, icone: r.icon })))
writeFileSync('src/data/generes/riot.json', JSON.stringify({ version, objets, runes, arbres: arbres.map((a) => ({ nom: a.name, icone: a.icon })) }) + '\n')
console.log(`${Object.keys(objets).length} objets, ${Object.keys(runes).length} runes`)

// ---------- icônes officielles (catalogue et fiches) ----------
const summ = lire(`${DD}/cdn/${version}/data/fr_FR/summoner.json`).data
const invocateurs = {}
for (const v of Object.values(summ)) if (v.modes.includes('CLASSIC') || v.id === 'SummonerMana') invocateurs[v.name] = v.image.full
// Fragments : Data Dragon ne les liste pas ; noms du client FR, icônes servies sous perk-images/StatMods.
const SM = 'perk-images/StatMods/'
const fragments = {
  'Force adaptative': SM + 'StatModsAdaptiveForceIcon.png',
  "Vitesse d'attaque": SM + 'StatModsAttackSpeedIcon.png',
  'Accélération de compétence': SM + 'StatModsCDRScalingIcon.png',
  'Vitesse de déplacement': SM + 'StatModsMovementSpeedIcon.png',
  'PV croissants': SM + 'StatModsHealthScalingIcon.png',
  'PV fixes': SM + 'StatModsHealthPlusIcon.png',
  'Ténacité et résistance aux ralentissements': SM + 'StatModsTenacityIcon.png',
}
const icones = {
  version,
  arbres: arbres.map((a) => ({ nom: a.name, icone: a.icon, lignes: a.slots.map((s) => s.runes.map((r) => ({ nom: r.name, icone: r.icon }))) })),
  fragments,
  invocateurs,
}
writeFileSync('src/data/generes/icones.json', JSON.stringify(icones) + '\n')
console.log(`${Object.keys(invocateurs).length} sorts d'invocateur, ${arbres.length} arbres de runes`)
