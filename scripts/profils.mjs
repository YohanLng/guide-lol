// Profil chiffré du kit de chaque champion, utilisé pour les fiches et les matchups calculés.
// Chiffres (recharges, portées, coûts, statistiques) : Data Dragon, patch de référence.
// Nature des sorts (contrôles, ruées, tirs, projectiles, boucliers…) : Meraki Analytics, lue dans le texte des effets.
// Si Meraki ne connaît pas encore un sort (champion récent ou refonte), on lit la description officielle anglaise de Riot.

const propre = (html = '') => html.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
const norm = (s = '') => s.toLowerCase().replace(/[^a-z0-9]/g, '')

/** Contrôles reconnus : [type, expression dans le texte, attribut de durée dans Meraki]. */
const CONTROLES = [
  ['etourdissement', /\bstun(s|ned|ning)?\b/, /stun/i],
  ['projection', /knock(s|ed|ing)? (\w+ )?(up|back|aside|airborne)|\bairborne\b|\bknock-?ups?\b|\bknockbacks?\b/, /knock|airborne/i],
  ['immobilisation', /\broot(s|ed|ing)?\b|\bsnare/, /root|snare/i],
  ['charme', /\bcharm(s|ed|ing)?\b/, /charm|disable/i],
  ['peur', /\bfear(s|ed|ing)?\b|\bflee(s|ing)?\b|\bterrif/, /fear|flee|terrif/i],
  ['provocation', /\btaunt(s|ed|ing)?\b/, /taunt/i],
  ['silence', /\bsilenc(e|es|ed|ing)\b/, /silence/i],
  ['suppression', /\bsuppress(es|ed|ing)?\b/, /suppress/i],
  ['sommeil', /\b(fall asleep|sleep|drows)/, /sleep|drows/i],
  ['metamorphose', /\bpolymorph/, /polymorph/i],
  ['attraction', /\bpull(s|ed|ing)? (\w+ ){0,3}(toward|towards|to )|\bpulls? (in )?(them|the target|enemies|all nearby enemies|nearby enemies)\b/, /pull/i],
  ['cloue', /\bgrounds? (them|enemies|the target|all|enemy)|\bgrounded\b|\bgrounding\b/, /ground/i],
  ['aveuglement', /\bblind(s|ed|ing)?\b|\bnearsight/, /blind|nearsight/i],
  ['desarmement', /\bdisarm(s|ed|ing)?\b/, /disarm/i],
  ['ralentissement', /\bslow(s|ed|ing)?\b/, /^slow$|slow duration|^slow /i],
]
const DURS = new Set(['etourdissement', 'projection', 'immobilisation', 'charme', 'peur', 'provocation', 'silence', 'suppression', 'sommeil', 'metamorphose', 'cloue', 'aveuglement', 'desarmement'])

function premierNombre(s) {
  const m = s.match(/(\d+(?:\.\d+)?)/)
  return m ? Number(m[1]) : undefined
}

/** Durée d'un contrôle : attribut « … Duration » de Meraki, sinon « for X second(s) » près du mot-clé. */
function dureeControle(type, texte, niveaux, re) {
  for (const l of niveaux) {
    const a = l.attribute ?? ''
    if (/duration/i.test(a) && (re.test(a) || (/disable|crowd control|cc /i.test(a) && type !== 'ralentissement'))) {
      const v = l.modifiers?.[0]?.values
      if (v?.length) return [v[0], v[v.length - 1]]
    }
  }
  const m = texte.match(new RegExp(`(${CONTROLES.find((c) => c[0] === type)[1].source})[^.]{0,80}?for (\\d+(?:\\.\\d+)?)(?: : (\\d+(?:\\.\\d+)?))? seconds?`))
  if (m) {
    const n = m.slice(-2).filter(Boolean).map(Number)
    return n.length === 2 ? [n[0], n[1]] : [n[0], n[0]]
  }
  return undefined
}

// Phrases qui parlent d'un effet subi ou d'une condition, pas de ce que fait le sort.
const CONDITION = /affected by|knocked down by|crowd control (during|that|effects? (on|that))|prioritiz|immune to (all )?(crowd|slows)|prematurely|\bbug\b|cannot be cast|is unable to cast/

function lireTags(texte, niveaux = []) {
  const t = texte
    .toLowerCase()
    .split(/(?<=[.!?])\s+/)
    .filter((phrase) => !CONDITION.test(phrase))
    .join(' ')
  const controles = []
  for (const [type, re, reDuree] of CONTROLES) {
    if (!re.test(t)) continue
    // « knocking them down » chez Meraki = interruption d'animation, pas une projection.
    if (type === 'projection' && !/knock(s|ed|ing)? (\w+ )?(up|back|aside|airborne)|airborne|knock-?up|knockback/.test(t)) continue
    const d = DURS.has(type) ? dureeControle(type, t, niveaux, reDuree) : undefined
    controles.push(d ? { type, duree: d } : { type })
  }
  const deplacement = /\bblink(s|ed|ing)?\b|\bteleport(s|ed|ing)?\b/.test(t)
    ? 'teleportation'
    : /\bdash(es|ed|ing)?\b|\bleap(s|ed|ing)?\b|\blunge(s|d)?\b|\bjump(s|ed|ing)? (to|toward|towards|over)\b|\bvault/.test(t)
      ? 'ruee'
      : undefined
  return {
    controles,
    deplacement,
    franchitMurs: /(through|over) (walls|terrain)|including (through|over) terrain/.test(t) || undefined,
    intouchable: /\buntargetable\b|\binvulnerab|\bstasis\b/.test(t) || undefined,
    invisible: /\binvisib|\bcamouflage/.test(t) || undefined,
    bouclier: /\bshield(s|ed|ing)?\b(?! (of|is|bash))/.test(t) && !/spell shield/.test(t) ? true : undefined,
    bouclierSort: /spell shield/.test(t) || undefined,
    bloqueProjectiles: /(block|destroy|intercept)\w* (all )?(hostile |enemy |incoming )*(non- ?turret )?(projectiles|missiles)/.test(t) || undefined,
    soin: /\bheal(s|ed|ing)?\b|restores? (\w+ )?health|\blife ?steal|\bomnivamp/.test(t) || undefined,
    imparable: /\bunstoppable\b|immune to crowd control|crowd control immun|displacement immunity|cleans/.test(t) || undefined,
    execution: /\bexecut(e|es|ed|ing)\b/.test(t) || undefined,
    degatsVrais: /true damage/.test(t) || undefined,
    bloqueParSbires: /first (two )?enemies hit|first enemy hit|first unit hit|first enemy (champion )?it (hits|collides)|collides? with (the first|an enemy|enemies)|stops? (at|upon hitting) the first/.test(t) || undefined,
    global: /\bglobal\b|anywhere on the map|any(where)? (location )?on the map|all (targetable )?enemy champions(?! (hit|in|within|near))/.test(t) || undefined,
    vitesse: /bonus movement speed|gains? (\d+% )?(bonus )?movement speed|\bhaste/.test(t) || undefined,
    zone: /\bin an area\b|\bnearby enemies\b|\bin a circle\b|\baround (him|her|it|them)self\b|\bin a cone\b/.test(t) || undefined,
  }
}

const sansVide = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && !(Array.isArray(v) && v.length === 0)))

const CIBLAGE = { Direction: 'tir', Location: 'tir', Vector: 'tir', Unit: 'cible', Auto: 'auto', Passive: 'passif' }
function ciblage(m) {
  const t = String(m?.targeting ?? '').split(/\s*\/\s*/)[0]
  return CIBLAGE[t] ?? (m ? 'special' : undefined)
}
const DEGATS = { PHYSICAL_DAMAGE: 'physique', MAGIC_DAMAGE: 'magique', MIXED_DAMAGE: 'mixte', TRUE_DAMAGE: 'vrais' }

function abilitesMeraki(mc, touche, nomEn) {
  const liste = mc?.abilities?.[touche] ?? []
  const noms = nomEn.split(/\s*[/|]\s*/).map(norm)
  const trouve = liste.filter((a) => noms.some((n) => n && (norm(a.name) === n || norm(a.name).includes(n) || n.includes(norm(a.name)))))
  return trouve.length ? trouve : liste.length && noms.length === 1 && liste.length > 1 && /transform/i.test(liste[0].name) ? liste : []
}

function fusionTags(a, b) {
  const r = { ...a }
  for (const [k, v] of Object.entries(b)) {
    if (k === 'controles') {
      const deja = new Set(r.controles.map((c) => c.type))
      r.controles = [...r.controles, ...v.filter((c) => !deja.has(c.type))]
    } else if (r[k] === undefined) r[k] = v
  }
  return r
}

export function construireProfils({ complet, completEn, meraki, version }) {
  const merakiParCle = Object.fromEntries(Object.values(meraki).map((c) => [String(c.id), c]))
  const profils = {}
  const inconnus = []
  for (const riot of Object.keys(complet)) {
    const f = complet[riot]
    const en = completEn[riot]
    const mc = merakiParCle[f.key]
    const touches = ['A', 'Z', 'E', 'R']
    const sorts = f.spells.map((s, i) => {
      const nomEn = en.spells[i].name
      const ab = abilitesMeraki(mc, 'QWER'[i], nomEn)
      let tags
      let source = 'meraki'
      if (ab.length) {
        tags = ab.map((a) => lireTags(a.effects.map((e) => e.description).join(' '), a.effects.flatMap((e) => e.leveling ?? []))).reduce(fusionTags)
      } else {
        source = 'riot'
        inconnus.push(`${riot} ${'QWER'[i]}`)
        tags = lireTags(`${propre(en.spells[i].description)} ${propre(en.spells[i].tooltip)}`)
      }
      const m = ab[0]
      const portees = s.range.map(Number).filter((x) => x > 0 && x < 25000)
      const projectile = m ? String(m.projectile).toUpperCase() === 'TRUE' : undefined
      return sansVide({
        touche: touches[i],
        nom: s.name,
        recharges: s.cooldown,
        portee: portees.length ? [portees[0], portees[portees.length - 1]] : undefined,
        cout: s.cost?.some((x) => x > 0) ? [s.cost[0], s.cost[s.cost.length - 1]] : undefined,
        charges: s.maxammo && Number(s.maxammo) > 1 ? Number(s.maxammo) : undefined,
        ciblage: ciblage(m) ?? (/in a (line|direction)|target direction|skillshot/i.test(propre(en.spells[i].description)) ? 'tir' : undefined),
        projectile,
        bloquableBouclier: m ? m.spellshieldable === true || String(m.spellshieldable).toLowerCase() === 'true' : undefined,
        degats: m ? DEGATS[m.damageType] : undefined,
        source,
        ...sansVide({ ...tags, bloqueParSbires: tags.bloqueParSbires && projectile !== false ? true : undefined }),
      })
    })
    const mp = mc?.abilities?.P ?? []
    const passif = sansVide({
      nom: f.passive.name,
      ...sansVide(mp.length ? lireTags(mp.map((a) => a.effects.map((e) => e.description).join(' ')).join(' ')) : lireTags(propre(en.passive.description))),
    })
    const st = f.stats
    profils[riot.toLowerCase()] = sansVide({
      stats: {
        portee: st.attackrange,
        pv: st.hp,
        pvNiv: st.hpperlevel,
        armure: st.armor,
        armureNiv: st.armorperlevel,
        rm: st.spellblock,
        rmNiv: st.spellblockperlevel,
        vitesse: st.movespeed,
        ad: st.attackdamage,
        adNiv: st.attackdamageperlevel,
        vitesseAttaque: st.attackspeed,
        regenPv: st.hpregen,
      },
      ressource: f.partype || 'Aucune',
      adaptatif: mc ? (mc.adaptiveType === 'MAGIC_DAMAGE' ? 'magique' : 'physique') : undefined,
      archetypes: mc?.roles,
      notes: mc?.attributeRatings ? sansVide({ degats: mc.attributeRatings.damage, robustesse: mc.attributeRatings.toughness, controle: mc.attributeRatings.control, mobilite: mc.attributeRatings.mobility, utilite: mc.attributeRatings.utility }) : undefined,
      infoRiot: f.info,
      conseilsAllies: f.allytips?.map(propre).filter(Boolean),
      conseilsContre: f.enemytips?.map(propre).filter(Boolean),
      passif,
      sorts,
      source: mc ? 'meraki' : 'riot',
    })
  }
  return { meta: { version }, profils, inconnus }
}
