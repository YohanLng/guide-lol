// Fiche détaillée calculée pour un champion et un rôle.
// Forces, faiblesses, conseils de sorts, plan de partie, erreurs et exercices : construits à partir des faits du kit
// (Data Dragon, Meraki Analytics). Runes, objets, ordre des compétences et combos : couche de connaissances rédigée
// (src/data/connaissances.ts). Aucune statistique de victoire, aucun échantillon.
import type { BaseRedigee, Build, ChampionCatalogue, Combo, PhaseDeJeu, RoleId, Runes, SourceRecommandation, Variante } from '../../data/types'
import { A_COMPLETER, CHAMPIONS_K, INVOCATEURS, OBJETS_K, PAGES, ROLES_K, SECONDAIRES, type CodeObjet } from '../../data/connaissances'
import {
  aControleDur, armureNiveau, controlesDurs, estFuite, estTir, melee, pvNiveau, ralentit, recharge1 as rc1, rechargeMax, sortsDe, typeDegats, ult,
  type Profil, type Profils, type SortProfil,
} from './profil'
import { estTank, estTireur, meilleureFuite, sortEchange } from './matchup'
import { listeControles, majuscule, nb, phrase, recharge, recharge1, ref } from './texte'

export type Genre = 'tireur' | 'enchanteur' | 'tank' | 'assassin' | 'combattant' | 'mage'
export const GENRES: Record<Genre, string> = {
  tireur: 'Tireur', enchanteur: 'Enchanteur', tank: 'Tank', assassin: 'Assassin', combattant: 'Combattant', mage: 'Mage',
}
const COULEURS: Record<Genre, string> = {
  tireur: '#e07a5f', enchanteur: '#9ad1b5', tank: '#8fa3b8', assassin: '#b07bd8', combattant: '#d9a066', mage: '#6aa9e9',
}
const NOM_ROLE: Record<RoleId, string> = { top: 'voie du haut', jungle: 'jungle', mid: 'voie du milieu', bot: 'voie du bas', support: 'support' }

const ARCHETYPE_GENRE: Record<string, Genre | undefined> = {
  MARKSMAN: 'tireur', ENCHANTER: 'enchanteur', TANK: 'tank', VANGUARD: 'tank', WARDEN: 'tank', CATCHER: 'tank', JUGGERNAUT: 'combattant',
  FIGHTER: 'combattant', DIVER: 'combattant', SKIRMISHER: 'combattant', ASSASSIN: 'assassin', MAGE: 'mage', BURST: 'mage', BATTLEMAGE: 'mage',
  ARTILLERY: 'mage',
}

export function genreDe(p: Profil): Genre {
  for (const a of p.archetypes ?? []) {
    const g = ARCHETYPE_GENRE[a]
    if (g) return g
  }
  if (estTireur(p)) return 'tireur'
  if (estTank(p)) return 'tank'
  if (p.adaptatif === 'magique') return 'mage'
  return melee(p) ? 'combattant' : 'tireur'
}

// ---------------------------------------------------------------- outils de lecture

const nonR = (p: Profil) => sortsDe(p, true)
const cc = (p: Profil) => nonR(p).filter(aControleDur).sort((a, b) => rc1(a) - rc1(b))
const ruees = (p: Profil) => p.sorts.filter((s) => s.deplacement)
const zoneDegats = (p: Profil) => nonR(p).filter((s) => s.zone && s.degats && !s.bascule).sort((a, b) => rc1(a) - rc1(b))
const poke = (p: Profil) => nonR(p).filter((s) => s.degats && estTir(s) && (s.portee?.[0] ?? 0) >= 800).sort((a, b) => (b.portee![0]) - (a.portee![0]))[0]
/** « ton E (Charme, 12 s) » */
const tonCd = (s: SortProfil) => `ton ${s.touche} (${s.nom}${recharge1(s) ? `, ${recharge1(s)}` : ''})`
const coutRang1 = (s: SortProfil) => s.cout?.[0] ?? 0

/** Rang d'une valeur parmi tous les champions (1 = la plus grande si desc). */
function rang(tous: Profils, val: (p: Profil) => number, moi: Profil, desc = true) {
  const v = val(moi)
  const l = Object.values(tous).map(val)
  return 1 + l.filter((x) => (desc ? x > v : x < v)).length
}

// ---------------------------------------------------------------- conseils de sorts

function conseilSort(s: SortProfil, p: Profil): string {
  const l: string[] = []
  const durs = controlesDurs(s)
  const fuites = p.sorts.filter(estFuite)
  if (durs.length) {
    const quoi = majuscule(listeControles(durs))
    if (s.ciblage === 'tir') l.push(`${quoi} : vise l’endroit où la cible va aller, pas celui où elle est, puis enchaîne tes dégâts pendant le contrôle.`)
    else if (s.ciblage === 'cible') l.push(`${quoi} sur une cible désignée : il ne rate pas, garde-le pour le champion qui compte ou pour couper une ruée.`)
    else if (s.ciblage === 'auto') l.push(`${quoi} porté par ta prochaine attaque : arrive au contact avant de l’activer, ou la cible sort de ta portée.`)
    else if (s.zone) l.push(`${quoi} : place-toi pour toucher plusieurs ennemis, puis enchaîne tes dégâts.`)
    else l.push(`${quoi} : garde-le pour le champion qui compte ou pour couper une ruée.`)
  } else if (s.bascule) {
    l.push('Recharge presque nulle : c’est un changement de mode, pas un sort d’échange. Choisis le mode selon la situation du combat.')
  } else if (s.degats && s.ciblage === 'tir') {
    l.push('Sort à viser : lance-le quand la cible est occupée (elle frappe un sbire, elle lance un sort), elle esquive moins.')
  }
  if (s.bloqueParSbires) l.push('Les sbires l’arrêtent : attends qu’aucun sbire ne soit sur la ligne.')
  if (s.deplacement) {
    const seule = fuites.length === 1
    const type = s.deplacement === 'ruee' ? 'Ruée' : 'Téléportation'
    l.push(
      `${type}${s.franchitMurs ? ' qui franchit les murs' : ''} : ${
        seule ? 'c’est ta seule fuite, ne t’en sers pour engager que si le kill est sûr.' : 'garde au moins une autre fuite disponible quand tu l’utilises pour engager.'
      }`,
    )
  }
  if (s.intouchable) l.push('Tu ne peux pas être ciblé pendant l’effet : garde-le pour esquiver un ultime ou un contrôle.')
  if (s.bouclierSort) l.push('Bloque un sort : active-le en réponse au contrôle adverse, pas avant.')
  if (s.bloqueProjectiles) l.push('Arrête les projectiles : place-le entre toi et le tireur adverse.')
  if (s.bouclier && !s.bouclierSort) l.push('Bouclier : active-le juste avant les dégâts adverses, il dure peu.')
  if (s.soin) l.push('Soigne : lance-le pendant l’échange pour finir avec plus de PV que l’adversaire.')
  if (s.execution) l.push('Achève : attends que la cible soit basse en PV pour le lancer.')
  if (s.degatsVrais) l.push('Une partie des dégâts ignore armure et résistance magique.')
  if (s.global) l.push('Portée globale : regarde la carte pour aider une autre voie.')
  if (s.invisible) l.push('Rend invisible : utilise-le pour te repositionner ou surprendre, pas en plein milieu des sorts adverses.')
  if (s.vitesse && !s.deplacement) l.push('Donne de la vitesse : pour rattraper une cible ou pour fuir.')
  if (ralentit(s) && !durs.length) l.push('Ralentit : il aide tes autres sorts à toucher.')
  if (s.charges && s.charges > 1) l.push(`Jusqu’à ${s.charges} charges : ne les vide pas toutes hors combat.`)
  const r = recharge(s)
  if (r) l.push(`Recharge : ${r}.`)
  return l.slice(0, 3).concat(l.length > 3 && r ? [`Recharge : ${r}.`] : []).filter((x, i, a) => a.indexOf(x) === i).join(' ')
}

function conseilPassif(p: Profil): string | undefined {
  const s = p.passif as Partial<SortProfil> & { nom: string }
  const l: string[] = []
  if (s.soin) l.push('Ton passif te soigne : prolonge un peu les échanges quand il est prêt.')
  if (s.invisible) l.push('Ton passif te rend invisible : sers-t’en pour te placer avant le combat.')
  if (s.bouclier) l.push('Ton passif te donne un bouclier : échange quand il est disponible.')
  if (s.execution) l.push('Ton passif achève les cibles basses en PV : garde un œil sur leur barre de vie.')
  if (s.vitesse) l.push('Ton passif te donne de la vitesse : utilise-la pour entrer et sortir des échanges.')
  if (s.controles?.some((c) => c.type !== 'ralentissement')) l.push(`Ton passif peut appliquer un ${listeControles(s.controles.filter((c) => c.type !== 'ralentissement'))} : compte-le dans tes échanges.`)
  return l.length ? l.join(' ') : undefined
}

// ---------------------------------------------------------------- forces et faiblesses

function forcesFaiblesses(nom: string, p: Profil, tous: Profils) {
  const n = Object.keys(tous).length
  const forces: string[] = []
  const faiblesses: string[] = []
  const R = ult(p)
  const durs = cc(p)
  const rs = ruees(p)
  const rPortee = rang(tous, (x) => x.stats.portee, p)
  if (!melee(p) && rPortee <= 25) forces.push(`Portée d’attaque de ${p.stats.portee} : ${rPortee}e plus longue sur ${n} champions.`)
  if (durs.length >= 2) forces.push(`Plusieurs contrôles durs hors ultime : ${durs.map((s) => `${ref(s, 'ton')} : ${listeControles(controlesDurs(s))}`).join(' ; ')}.`)
  else if (durs.length === 1 && rc1(durs[0]) <= 10) forces.push(`Un contrôle dur qui revient vite : ${tonCd(durs[0])}, ${listeControles(controlesDurs(durs[0]))}.`)
  if (rs.length >= 2) forces.push(`Mobile : ${phrase(rs.map((s) => tonCd(s)))} ${rs.some((s) => s.franchitMurs) ? 'dont au moins un franchit les murs' : 'pour entrer et sortir des combats'}.`)
  const esq = p.sorts.filter((s) => s.intouchable || s.bouclierSort || s.bloqueProjectiles)
  if (esq.length) forces.push(`Outil défensif contre les sorts : ${phrase(esq.map((s) => `${ref(s, 'ton')} (${s.intouchable ? 'impossible à cibler' : s.bouclierSort ? 'bloque un sort' : 'arrête les projectiles'})`))}.`.replace(/\) \(/g, ', ').replace('))', ')'))
  const soins = p.sorts.filter((s) => s.soin)
  if (soins.length || (p.passif as { soin?: boolean }).soin) forces.push(`Récupère des PV en combat${soins.length ? ` avec ${phrase(soins.map((s) => ref(s, 'ton')))}` : ' grâce à ton passif'} : tu tiens les échanges longs.`)
  if (R.global) forces.push(`${majuscule(ref(R, 'ton'))} a une portée globale : tu peux peser sur une autre partie de la carte.`)
  if (R.zone && aControleDur(R)) forces.push(`${majuscule(ref(R, 'ton'))} contrôle plusieurs ennemis à la fois (${listeControles(controlesDurs(R))}) : fort en combat d’équipe.`)
  if (p.sorts.some((s) => s.execution)) forces.push(`Achève les cibles basses avec ${phrase(p.sorts.filter((s) => s.execution).map((s) => ref(s, 'ton')))}.`)
  if (p.sorts.some((s) => s.invisible) || (p.passif as { invisible?: boolean }).invisible) forces.push('Peut devenir invisible : surprend les adversaires sans balise de contrôle.')
  const rPv = rang(tous, (x) => pvNiveau(x, 1), p)
  if (rPv <= 20) forces.push(`${nb(pvNiveau(p, 1))} PV au niveau 1 : ${rPv}e total le plus élevé sur ${n}.`)
  if (['Aucune', 'Fureur', 'Rage', 'Courage', 'Férocité', 'Puits de sang', 'Afflux sanguin', 'Agressivité', 'Impulsion', 'Vapeur', 'Bouclier'].includes(p.ressource))
    forces.push(`Pas de mana (${p.ressource === 'Aucune' ? 'sorts gratuits' : p.ressource.toLowerCase()}) : tu ne dépends pas de la régénération de mana en voie.`)
  const ech = sortEchange(p)
  if (ech && rechargeMax(ech) <= 4) forces.push(`${majuscule(tonCd(ech))} revient très vite (${nb(rechargeMax(ech))} s au rang max) : tu peux échanger souvent.`)

  // faiblesses
  if (!p.sorts.some(estFuite)) faiblesses.push('Aucune ruée, téléportation ni invulnérabilité : sans Saut éclair, un champion qui te saute dessus te met en danger.')
  else if (p.sorts.filter(estFuite).every((s) => s.touche === 'R')) faiblesses.push(`Ta seule fuite est ${tonCd(R)} : avant le niveau 6 et pendant sa recharge, tu dépends de ton placement.`)
  if (melee(p)) faiblesses.push(`Mêlée (portée ${p.stats.portee}) : les champions à distance te touchent en voie sans que tu puisses répondre.`)
  if (!durs.length && !aControleDur(R)) faiblesses.push('Aucun contrôle dur : tu ne peux pas arrêter un champion qui fonce sur toi ou sur ton carry.')
  else if (durs.length && durs.every((s) => s.ciblage === 'tir')) faiblesses.push(`Tes contrôles se visent : ${phrase(durs.map((s) => ref(s, 'ton')))}. Raté, tu attends sa recharge sans protection.`)
  const rPvBas = rang(tous, (x) => pvNiveau(x, 1), p, false)
  if (rPvBas <= 20) faiblesses.push(`${nb(pvNiveau(p, 1))} PV au niveau 1 (${rPvBas}e total le plus bas sur ${n}) : un échange raté coûte cher.`)
  const rArm = rang(tous, (x) => armureNiveau(x, 6), p, false)
  if (rArm <= 20) faiblesses.push(`Armure faible (${armureNiveau(p, 6)} au niveau 6) : les dégâts physiques te font mal.`)
  const rVit = rang(tous, (x) => x.stats.vitesse, p, false)
  if (rVit <= 25) faiblesses.push(`Vitesse de déplacement de base basse (${p.stats.vitesse}) : tu rattrapes et tu fuis moins bien.`)
  const rc = rc1(R)
  if (rc >= 120) faiblesses.push(`${majuscule(tonCd(R))} : une seule tentative par combat, un ultime raté se paie longtemps.`)
  if (p.ressource === 'Mana') {
    const total = nonR(p).reduce((t, s) => t + coutRang1(s), 0)
    const rCout = rang(tous, (x) => (x.ressource === 'Mana' ? sortsDe(x, true).reduce((t, s) => t + (s.cout?.[0] ?? 0), 0) : 0), p)
    if (rCout <= 30 && total > 0) faiblesses.push(`Sorts chers au rang 1 (${total} mana pour A, Z et E) : vider ta mana en poussant te laisse sans réponse.`)
  }
  if (!forces.length) forces.push(`Kit sans point extrême : ${nom} gagne surtout par l’exécution de son combo et le placement.`)
  if (!faiblesses.length) faiblesses.push('Pas de faiblesse marquée dans les chiffres du kit : ses limites viennent surtout des recharges de ses sorts clés.')
  return { forces: forces.slice(0, 6), faiblesses: faiblesses.slice(0, 5) }
}

// ---------------------------------------------------------------- runes, objets, sorts d'invocateur

const FRAGMENTS: Record<Genre, string[]> = {
  tireur: ["Vitesse d'attaque", 'Force adaptative', 'PV croissants'],
  enchanteur: ['Accélération de compétence', 'Force adaptative', 'PV croissants'],
  tank: ['Accélération de compétence', 'Force adaptative', 'PV croissants'],
  assassin: ['Force adaptative', 'Force adaptative', 'PV croissants'],
  combattant: ['Force adaptative', 'Force adaptative', 'PV croissants'],
  mage: ['Force adaptative', 'Force adaptative', 'PV croissants'],
}

const POURQUOI_CLE: Record<string, (p: Profil) => string> = {
  Conquérant: (p) => `Tes combats durent : ${sortEchange(p) ? tonCd(sortEchange(p)!) : 'tes sorts'} et tes attaques font monter les effets, puis tu te soignes en frappant.`,
  'Attaque soutenue': () => 'Trois attaques de suite sur la même cible la rendent plus fragile : idéal pour tes échanges à l’attaque de base.',
  'Tempo mortel': () => 'Tes combats reposent sur les attaques de base : la vitesse d’attaque gagnée en combat augmente tes dégâts.',
  'Jeu de jambes': () => 'Chaque attaque chargée te soigne et te fait accélérer : tu tiens la voie et tu repositionnes entre deux tirs.',
  Électrocution: (p) => `Trois attaques ou sorts sur le même champion en peu de temps déclenchent l’explosion : ${phrase(nonR(p).filter((s) => s.degats).slice(0, 2).map((s) => ref(s, 'ton')))} suffisent souvent.`,
  'Moisson noire': () => 'Tu achèves les champions bas en PV et chaque élimination ajoute des dégâts pour la suite de la partie.',
  'Déluge de lames': () => 'Tes premières attaques partent beaucoup plus vite : idéal pour un engagement court.',
  "Invocation d'Aery": () => 'Aery part sur l’ennemi que tu touches ou sur l’allié que tu protèges : utile à chaque sort.',
  'Comète arcanique': (p) => `Chaque sort qui touche un champion envoie une comète : ${poke(p) ? `${ref(poke(p)!, 'ton')} la déclenche de loin` : 'elle ajoute des dégâts à tes échanges'}.`,
  'Assaut du maraudeur': () => 'Trois coups rapides te donnent une forte accélération : pour entrer, échanger et ressortir.',
  "Poigne de l'immortel": () => 'Tes échanges en voie rapportent des PV et des dégâts, et tu gagnes des PV max définitivement.',
  'Après-coup': () => 'Quand tu immobilises un ennemi, tu deviens très résistant pendant quelques secondes : parfait pour engager.',
  Gardien: () => 'Tu protèges un allié proche avec un bouclier quand il est attaqué.',
  'Premier coup': () => 'Toucher un champion le premier rapporte de l’or et des dégâts bonus : récompense les échanges à distance.',
}

function lireEntree(id: string, role: RoleId, roles: RoleId[]) {
  const direct = ROLES_K[`${id}/${role}`]
  if (direct) return { e: direct, repris: undefined as RoleId | undefined }
  for (const r of roles) if (ROLES_K[`${id}/${r}`]) return { e: ROLES_K[`${id}/${r}`], repris: r }
  return { e: undefined, repris: undefined }
}

function objetsDepart(role: RoleId, g: Genre, p: Profil): CodeObjet[] {
  if (role === 'support') return ['atlas', 'potion']
  if (role === 'jungle') {
    const familier: CodeObjet = g === 'tank' ? 'ixamandre' : g === 'assassin' || g === 'combattant' && ruees(p).length >= 2 ? 'chardent' : 'sautenuage'
    return [familier, 'potion']
  }
  if (g === 'tireur') return ['lameD', 'potion']
  if (typeDegats(p) === 'magique' && g !== 'tank') return ['anneau', 'potion']
  if (g === 'tank') return ['bouclierD', 'potion']
  return ['lameD', 'potion']
}

function situationnels(g: Genre, p: Profil, coeur: number[]): { ids: number[]; texte: string } {
  const mag = typeDegats(p) === 'magique'
  const choix: [string, CodeObjet][] =
    g === 'tank'
      ? [['contre les dégâts physiques', 'rand'], ['contre les dégâts magiques', 'nature'], ['contre les soins', 'epine'], ['contre les contrôles', 'merc']]
      : g === 'enchanteur'
        ? [['contre les contrôles sur ton carry', 'mikael'], ['contre beaucoup de dégâts de zone', 'redem'], ['contre les soins', 'morel'], ['pour protéger toute l’équipe', 'solari']]
        : mag
          ? [['contre les dégâts physiques', 'zho'], ['contre les dégâts magiques', 'bans'], ['contre les soins', 'morel'], ['contre les tanks', 'vide']]
          : g === 'tireur'
            ? [['contre les assassins', 'arcb'], ['contre les dégâts magiques', 'malmo'], ['contre les soins', 'rappel'], ['contre les tanks', 'domi']]
            : [['contre les dégâts physiques', 'danse'], ['contre les dégâts magiques', 'malmo'], ['contre les soins', 'chimi'], ['contre les tanks', 'couperet']]
  const garde = choix.filter(([, c]) => !coeur.includes(OBJETS_K[c]))
  return { ids: garde.map(([, c]) => OBJETS_K[c]), texte: garde.map(([q, c]) => `${q} : ${NOMS_OBJETS[c] ?? c}`).join(' ; ') }
}

/** Noms des objets situationnels pour la phrase « selon la partie » (les autres noms sont lus dans riot.json par l'interface). */
export const NOMS_OBJETS: Partial<Record<CodeObjet, string>> = {
  rand: 'Présage de Randuin', nature: 'Force de la nature', epine: 'Cotte épineuse', merc: 'Sandales de Mercure', mikael: 'Bénédiction de Mikael',
  redem: 'Rédemption', morel: 'Morellonomicon', solari: "Médaillon de l'Iron Solari", zho: 'Sablier de Zhonya', bans: 'Voile de la banshee',
  vide: 'Bâton du vide', arcb: 'Arc-bouclier immortel', malmo: 'Gueule de Malmortius', rappel: 'Rappel mortel', domi: 'Salutations de Dominik',
  danse: 'Danse de la mort', chimi: 'Épée dentelée chimico-punk', couperet: 'Couperet noir',
}

function construireRunesBuild(c: ChampionCatalogue, role: RoleId, p: Profil, g: Genre) {
  const roles = c.roles.map((r) => r.role)
  const { e, repris } = A_COMPLETER.has(c.id) ? { e: undefined, repris: undefined } : lireEntree(c.id, role, roles)
  if (!e) return { runes: [] as Runes[], builds: [] as Build[], invocateurs: [] as string[], repris, manque: true }
  const [pageSec, objetsTxt, botte, inv] = e.split('|')
  const [cle, sec] = pageSec.split(' ')
  const page = PAGES[cle]
  const s = SECONDAIRES[sec]
  const runes: Runes[] = [
    {
      nom: `Page ${page.cle}`,
      principale: page.principale,
      cle: page.cle,
      lignes: [...page.lignes],
      secondaire: s.arbre,
      lignesSecondaires: [...s.lignes],
      fragments: FRAGMENTS[g],
      pourquoi: POURQUOI_CLE[page.cle]?.(p) ?? '',
    },
  ]
  const coeur = objetsTxt.split(' ').map((x) => OBJETS_K[x as CodeObjet])
  const sit = situationnels(g, p, coeur)
  const builds: Build[] = [
    {
      nom: 'Base',
      quand: `Le chemin d’objets par défaut. Selon la partie, ${sit.texte}.`,
      objetsDepart: objetsDepart(role, g, p).map((x) => String(OBJETS_K[x])),
      objetsCoeur: coeur.map(String),
      bottes: botte === '-' ? '' : String(OBJETS_K[botte as CodeObjet]),
      situationnels: sit.ids.map(String),
    },
  ]
  let invocateurs = inv.split('').map((x) => INVOCATEURS[x])
  if (repris && role === 'jungle') invocateurs = ['Châtiment', 'Saut éclair']
  else if (repris && invocateurs.includes('Châtiment')) invocateurs = ['Saut éclair', role === 'bot' ? 'Soins' : role === 'support' ? 'Embrasement' : 'Téléportation']
  return { runes, builds, invocateurs, repris, manque: false }
}

// ---------------------------------------------------------------- ordre et combos

function ordre(id: string): string | undefined {
  const o = CHAMPIONS_K[id]?.o
  if (!o) return undefined
  if (/^[AZE]{3}$/.test(o)) return `R dès que possible (niveaux 6, 11 et 16), puis ${o.split('').join(' > ')}. Niveaux 1 à 3 : un point dans chaque sort.`
  return o
}

function combos(id: string, p: Profil): Combo[] {
  const k = CHAMPIONS_K[id]?.k
  if (k) return [{ nom: 'Combo principal', touches: k[0], quand: k[1] }]
  const R = ult(p)
  const seq: SortProfil[] = []
  const r = nonR(p).filter((s) => s.deplacement).sort((a, b) => rc1(a) - rc1(b))[0]
  if (r) seq.push(r)
  for (const s of cc(p)) if (!seq.includes(s)) seq.push(s)
  for (const s of nonR(p).filter((s) => s.degats).sort((a, b) => rc1(a) - rc1(b))) if (!seq.includes(s)) seq.push(s)
  if (R.degats || aControleDur(R)) seq.push(R)
  if (seq.length < 2) return []
  const parts: string[] = []
  if (r) parts.push(`${ref(r, 'ton')} pour arriver`)
  const c1 = cc(p).find((s) => s !== r)
  if (c1) parts.push(`${ref(c1, 'ton')} pour immobiliser`)
  parts.push('puis tes sorts de dégâts')
  return [{ nom: 'Enchaînement de base', touches: seq.map((s) => s.touche).join(' > '), quand: `Ordre construit à partir de la nature des sorts : ${parts.join(', ')}${seq.includes(R) ? ', et ton R pour finir' : ''}.` }]
}

// ---------------------------------------------------------------- plan de partie

function enBref(role: RoleId, p: Profil, g: Genre) {
  const traits: string[] = []
  const durs = cc(p)
  const pk = poke(p)
  if (pk) traits.push(`tu touches de loin avec ${ref(pk, 'ton')}`)
  if (durs.length) traits.push(`tu contrôles avec ${phrase(durs.map((s) => ref(s, 'ton')))}`)
  const mob = ruees(p).filter((s) => s.touche !== 'R')
  if (mob.length) traits.push(`tu te déplaces avec ${phrase(mob.map((s) => ref(s, 'ton')))}`)
  const R = ult(p)
  traits.push(`ton R (${R.nom}) ${R.global ? 'agit sur toute la carte' : aControleDur(R) ? `contrôle (${listeControles(controlesDurs(R))})` : R.deplacement ? 'te déplace' : 'est ton pic de puissance'}`)
  return `${GENRES[g]} ${melee(p) ? 'de mêlée' : `à distance (portée ${p.stats.portee})`} en ${NOM_ROLE[role]} : ${phrase(traits.slice(0, 3))}.`
}

function phases(role: RoleId, p: Profil, g: Genre): PhaseDeJeu[] {
  const R = ult(p)
  const durs = cc(p)
  const ech = sortEchange(p)
  const pk = poke(p)
  const zone = zoneDegats(p)[0]
  const fuite = meilleureFuite(p)
  const mob = ruees(p).filter((s) => s.touche !== 'R')
  const debut: string[] = []
  const milieu: string[] = []
  const fin: string[] = []

  // ---- début
  let objDebut: string
  if (role === 'jungle') {
    objDebut = durs.length || mob.length ? 'Finir ton premier tour et préparer un gank' : 'Finir ton premier tour et suivre la jungle adverse'
    if (zone) debut.push(`${majuscule(tonCd(zone))} touche tout le camp : c’est ton sort principal pour nettoyer les monstres.`)
    if (durs.length && mob.length) debut.push(`Gank avec ${ref(mob[0], 'ton')} pour arriver puis ${ref(durs[0], 'ton')} (${listeControles(controlesDurs(durs[0]))}) : les deux doivent être prêts avant d’entrer en voie.`)
    else if (durs.length) debut.push(`Sans ruée hors ultime, passe par un buisson ou par derrière la voie : ${ref(durs[0], 'ton')} doit toucher dès ton arrivée.`)
    else debut.push('Sans contrôle dur, va ganker une voie où ton allié a lui-même un contrôle, ou une cible déjà sans Saut éclair.')
  } else if (role === 'support') {
    objDebut = g === 'enchanteur' ? 'Protéger ton tireur pendant ses échanges' : durs.length ? 'Chercher l’engagement avec ton contrôle' : 'Gêner le tireur adverse et contrôler les buissons'
    if (durs.length) debut.push(`${majuscule(tonCd(durs[0]))} est ton outil d’engagement : lance-le quand le tireur adverse avance pour un sbire.`)
    const prot = p.sorts.filter((s) => s.bouclier || s.soin)
    if (prot.length) debut.push(`${majuscule(phrase(prot.map((s) => ref(s, 'ton'))))} : garde-le pour le moment où l’adversaire engage ton tireur.`)
  } else {
    objDebut = pk && !melee(p) ? `Gagner la voie à distance avec ${ref(pk, 'ton')}` : pk ? `Toucher ${ref(pk, 'ton')} avant d’aller au contact` : melee(p) ? 'Farmer sans subir, puis échanger quand tes sorts sont prêts' : 'Farmer et échanger à la limite de ta portée'
    if (ech) debut.push(`Échange quand ${tonCd(ech)} est prêt : c’est ton sort de dégâts qui revient le plus vite.`)
    if (pk) debut.push(`${majuscule(ref(pk, 'ton'))} porte à ${pk.portee![0]} : touche l’adversaire quand il va chercher un sbire.`)
    if (zone && role !== 'bot') debut.push(`${majuscule(tonCd(zone))} touche plusieurs sbires : pousse la vague avant de bouger ou de rentrer à la base.`)
  }
  if (p.ressource === 'Mana') {
    const cher = nonR(p).filter((s) => coutRang1(s) > 0).sort((a, b) => coutRang1(b) - coutRang1(a))[0]
    if (cher) debut.push(`${majuscule(ref(cher, 'ton'))} coûte ${coutRang1(cher)} mana au rang 1 : ne le lance pas sur la vague sans raison au début.`)
  }
  debut.push(`Niveau 6 : ${tonCd(R)}${R.global ? ', à portée globale : regarde les autres voies avant de le lancer' : aControleDur(R) ? `, ${listeControles(controlesDurs(R))} : il ouvre un kill ${role === 'jungle' ? 'sur une voie où ton allié a encore ses sorts' : 'avec ton jungler'}` : ' : ton pic de puissance, cherche l’échange quand il est prêt et évite-le pendant sa recharge'}.`)

  // ---- milieu
  let objMilieu: string
  if (R.global && g !== 'tireur') objMilieu = 'Peser sur toute la carte avec ton ultime'
  else if (g === 'assassin') objMilieu = 'Chercher les cibles isolées'
  else if (g === 'combattant' && role === 'top') objMilieu = 'Pousser une voie seul et attirer du monde'
  else if (g === 'tank' || g === 'enchanteur') objMilieu = 'Préparer la vision et les objectifs avec ton équipe'
  else if (g === 'tireur') objMilieu = 'Prendre les tours en restant avec ton équipe'
  else objMilieu = 'Pousser ta voie puis rejoindre les objectifs'
  if (mob.length) milieu.push(`${majuscule(phrase(mob.map((s) => tonCd(s))))} : tu rejoins un combat plus vite que les champions sans ruée, ${mob.length > 1 ? 'mais garde-en un pour repartir' : 'mais tu n’as plus de sortie une fois qu’il est utilisé'}.`)
  else milieu.push(`Sans ruée hors ultime et avec ${p.stats.vitesse} de vitesse de déplacement, déplace-toi avec ton équipe : seul dans une zone sans vision, tu n’as pas de sortie.`)
  if (zone && role !== 'support') milieu.push(`${majuscule(ref(zone, 'ton'))} nettoie vite une vague : pousse ta voie avant de bouger vers un objectif, l’adversaire devra choisir entre la vague et toi.`)
  if (rc1(R) > 0) milieu.push(`Ton R revient en ${recharge1(R)} au niveau 6 : lance un objectif (dragon, héraut) quand il est disponible, pas juste après l’avoir utilisé.`)
  if (p.sorts.some((s) => s.invisible)) milieu.push('Ton invisibilité contourne la vision normale : seules les balises de contrôle et les sorts révélateurs te trouvent, place-toi en avance.')
  else if (durs.length && role !== 'support') milieu.push(`${majuscule(ref(durs[0], 'ton'))} dans un buisson sans vision adverse : c’est ton meilleur moyen d’attraper une cible isolée.`)
  else if (role === 'support') milieu.push('Pose tes balises devant l’objectif suivant avant que ton équipe n’y aille.')

  if (milieu.length < 2) milieu.push(`Garde ${ref(R, 'ton')} pour le combat autour du prochain objectif plutôt que pour une escarmouche sans enjeu.`)

  // ---- fin
  let objFin: string
  const engage = (R.zone && aControleDur(R)) || (g === 'tank' && (durs.length > 0 || aControleDur(R)))
  if (g === 'enchanteur') objFin = 'Protéger ton carry plutôt qu’attaquer'
  else if (engage) objFin = 'Ouvrir les combats au bon moment'
  else if (g === 'tireur') objFin = 'Frapper ce qui est à portée, sans avancer'
  else if (g === 'assassin') objFin = 'Éliminer la cible fragile, puis ressortir'
  else if (g === 'mage') objFin = 'Toucher plusieurs ennemis depuis la deuxième ligne'
  else objFin = 'Plonger sur la ligne arrière ou tenir le front'
  fin.push(`${melee(p) ? 'Mêlée' : `Portée ${p.stats.portee}`} : ${
    melee(p) ? 'attends que les contrôles adverses soient lancés avant d’entrer.' : 'reste à cette distance de l’ennemi le plus proche, avance seulement quand ses ruées sont utilisées.'
  }`)
  if (engage) fin.push(`${majuscule(R.zone && aControleDur(R) ? ref(R, 'ton') : ref(durs[0] ?? R, 'ton'))} : lance-le quand plusieurs ennemis sont regroupés ou quand leur carry est à portée, jamais seul devant ton équipe.`)
  if (fuite && fuite.touche !== 'R') fin.push(`Garde ${tonCd(fuite)} pour sortir du combat ou esquiver l’engagement adverse.`)
  else if (!fuite) fin.push(`Aucune fuite et ${pvNiveau(p, 16)} PV au niveau 16 (de base, sans objets) : place-toi derrière un allié qui peut te protéger.`)
  const zf = zoneDegats(p)[0]
  if (R.deplacement && fuite?.touche === 'R') fin.push(`${majuscule(ref(R, 'ton'))} est aussi ta seule ruée : si tu l’utilises pour entrer, tu n’as plus de sortie.`)
  else if (zf && g !== 'tank') fin.push(`${majuscule(ref(zf, 'ton'))} touche en zone : vise le groupe quand les ennemis se serrent autour d’un objectif.`)
  if (rechargeMax(R) > 0) fin.push(`Au niveau 16, ton R revient en ${nb(rechargeMax(R))} s : après l’avoir utilisé, évite le combat suivant s’il arrive avant ce délai.`)
  if (g === 'enchanteur') {
    const prot = p.sorts.filter((s) => s.bouclier || s.soin)
    if (prot.length) fin.push(`${majuscule(phrase(prot.map((s) => ref(s, 'ton'))))} sur ton carry au moment où il est attaqué, pas avant.`)
  }

  return [
    { phase: 'Début de partie', objectif: objDebut, conseils: debut.slice(0, 4) },
    { phase: 'Milieu de partie', objectif: objMilieu, conseils: milieu.slice(0, 4) },
    { phase: 'Fin de partie', objectif: objFin, conseils: fin.slice(0, 4) },
  ]
}

function objectifsDebut(role: RoleId, p: Profil, k: Combo[]): string[] {
  const R = ult(p)
  const l: string[] = []
  const durs = cc(p)
  const mob = ruees(p).filter((s) => s.touche !== 'R')
  if (durs.length && mob.length && durs[0] !== mob[0]) l.push(`Niveau 3 : ${ref(mob[0], 'ton')} et ${ref(durs[0], 'ton')} sont disponibles, c’est ton premier vrai moment de menace.`)
  else if (durs.length) l.push(`Niveau 3 : avec ${ref(durs[0], 'ton')}, tu peux punir une erreur de placement adverse.`)
  if (k.length) l.push(`Avant chaque échange, vérifie que les sorts de ton combo (${k[0].touches}) sont prêts.`)
  l.push(`Niveau 6 : ${tonCd(R)}. ${R.global ? 'Regarde la carte entière.' : aControleDur(R) ? (role === 'jungle' ? 'Va ganker la voie où ton allié peut suivre ton contrôle.' : 'Préviens ton jungler.') : 'Ton potentiel de kill augmente nettement.'}`)
  if (role === 'jungle') l.push('Après ton premier tour, va là où ton équipe a un contrôle ou une voie poussée vers l’ennemi.')
  return l
}

function erreurs(p: Profil, role: RoleId): string[] {
  const l: string[] = []
  const R = ult(p)
  const bloques = p.sorts.filter((s) => s.bloqueParSbires && aControleDur(s))
  if (bloques.length) l.push(`Lancer ${ref(bloques[0], 'ton')} à travers la vague : les sbires l’arrêtent et tu perds ton contrôle pour ${recharge1(bloques[0])}.`)
  const fuites = p.sorts.filter(estFuite)
  if (fuites.length === 1 && fuites[0].touche !== 'R') l.push(`Utiliser ${tonCd(fuites[0])} pour engager alors que c’est ta seule fuite.`)
  if (fuites.length === 1 && fuites[0].touche === 'R' && rc1(R) > 0) l.push(`Entrer dans un combat avec ${tonCd(R)} sans attendre sa recharge pour ressortir : c’est ta seule fuite.`)
  if (!fuites.length) l.push('Avancer sans Saut éclair disponible : tu n’as aucun autre moyen de sortir d’un engagement.')
  if (rc1(R) >= 80) l.push(`Lancer ${tonCd(R)} sur une cible qui a encore toutes ses fuites.`)
  const durs = cc(p)
  if (durs.some((s) => s.ciblage === 'tir')) l.push(`Lancer ${ref(durs.find((s) => s.ciblage === 'tir')!, 'ton')} sur une cible qui marche droit vers toi en ayant une ruée disponible : elle l’esquive, attends sa ruée.`)
  const dash = nonR(p).filter((s) => s.deplacement && rc1(s) >= 5).sort((a, b) => rc1(b) - rc1(a))[0]
  if (dash) l.push(`Utiliser ${tonCd(dash)} juste pour te rapprocher d’un sbire : pendant sa recharge, tu n’as plus ce moyen d’engager ou d’esquiver.`)
  const def = p.sorts.find((s) => s.intouchable || s.bouclierSort || s.bloqueProjectiles)
  if (def) l.push(`Lancer ${tonCd(def)} avant que l’adversaire ait utilisé son sort clé : il attend simplement la fin de l’effet.`)
  if (role === 'jungle') {
    const c0 = cc(p)[0]
    l.push(c0 ? `Ganker alors que ${tonCd(c0)} est en recharge : sans lui, ta cible sort simplement de ta portée.` : 'Ganker une cible qui a encore son Saut éclair : sans contrôle dur, tu ne la rattrapes pas.')
    // zone sans type de dégâts connu accepté : certains sorts ne sont lus que dans le texte Riot
    const z = nonR(p).filter((s) => s.zone && !s.bascule && rc1(s) > 0).sort((a, b) => rc1(a) - rc1(b))[0]
    if (z) l.push(`Lancer ${ref(z, 'ton')} sur un seul monstre d’un camp groupé : il frappe en zone, place-toi pour toucher tout le camp et finir ton tour plus vite.`)
  }
  if (p.ressource === 'Énergie') l.push('Vider ton énergie pour un sbire avant un échange : l’énergie remonte vite, mais pas assez pour un combo complet tout de suite.')
  if (p.ressource === 'Mana') l.push('Pousser la vague avec tous tes sorts au niveau 1 à 3 : tu n’as plus de mana quand le jungler adverse arrive.')
  if (rechargeMax(R) === 0) l.push(`Lancer ${ref(R, 'ton')} dès qu’il est disponible sans combat en vue : garde-le pour un objectif ou un engagement.`)
  if (melee(p) && role !== 'jungle') l.push('Rester à portée des sorts de l’adversaire à distance sans pouvoir lui répondre : prends les sbires au moment où ses sorts sont en recharge.')
  if (!melee(p) && role !== 'jungle') l.push(`Avancer devant tes sbires : avec ${pvNiveau(p, 6)} PV au niveau 6, un engagement adverse te coûte souvent le kill.`)
  return l.slice(0, 5)
}

function exercices(p: Profil, role: RoleId, k: Combo[]): string[] {
  const l: string[] = []
  const tir = [...cc(p).filter(estTir), ...nonR(p).filter((s) => estTir(s) && s.degats)][0]
  if (tir) l.push(`Partie contre l’IA : lance 20 fois ${ref(tir, 'ton')} et compte combien touchent un champion, puis refais l’exercice en essayant de battre ton score.`)
  const ech = sortEchange(p)
  if (!tir && ech) l.push(`Partie contre l’IA : pendant 5 minutes, place ${tonCd(ech)} sur un champion à chaque fin de recharge, sans le gaspiller sur les sbires.`)
  if (k.length) l.push(`Outil d’entraînement : répète ${k[0].touches} 10 fois de suite sur le mannequin, sans faute de touche ni attente entre les sorts.`)
  l.push(`En partie, après le niveau 6 : dis à voix haute le moment où ${tonCd(ult(p))} revient, et attends ce moment pour forcer un combat.`)
  if (l.length < 2) l.push('Outil d’entraînement : lance chacun de tes sorts sur le mannequin et note sa recharge au rang 1 puis au rang max, pour savoir quand il revient en combat.')
  if (role === 'jungle') l.push('Note l’heure de fin de ton premier tour de jungle sur 5 parties, puis cherche à la réduire sans sauter de camp.')
  else if (role === 'support') l.push('Note le nombre de balises posées à 15 minutes sur 5 parties, puis cherche à l’augmenter.')
  else l.push('Note tes sbires tués à 10 minutes sur 5 parties, puis cherche à faire mieux que ta moyenne.')
  return l
}

// ---------------------------------------------------------------- fiche complète

export interface FicheCalculee {
  base: BaseRedigee
  variante: Variante
  genre: Genre
}

export const SOURCE_FICHE: SourceRecommandation = {
  type: 'analyse',
  libelle:
    'Fiche calculée : forces, faiblesses, conseils de sorts, plan, erreurs et exercices sont déduits des données du kit (Data Dragon, Meraki Analytics) ; runes, objets, ordre des compétences et combos viennent d’une analyse rédigée du guide. Aucune statistique de victoire ni d’échantillon.',
}

export function calculerFiche(c: ChampionCatalogue, role: RoleId, p: Profil, tous: Profils): FicheCalculee {
  const g = genreDe(p)
  const { forces, faiblesses } = forcesFaiblesses(c.nom, p, tous)
  const conseilsSorts: BaseRedigee['conseilsSorts'] = {}
  const ps = conseilPassif(p)
  if (ps) conseilsSorts.P = ps
  for (const s of p.sorts) conseilsSorts[s.touche] = conseilSort(s, p)
  const LIB = { degats: 'dégâts', robustesse: 'robustesse', controle: 'contrôle', mobilite: 'mobilité', utilite: 'utilité' } as const
  const notes = (Object.keys(LIB) as (keyof typeof LIB)[]).filter((x) => p.notes?.[x] != null).map((x) => `${LIB[x]} ${p.notes![x]}`)
  const td = typeDegats(p)
  const pitch = `${notes.length ? `Notes de profil (Meraki Analytics, sur 3) : ${notes.join(', ')}. ` : ''}Dégâts surtout ${td === 'mixte' ? 'mixtes' : td === 'magique' ? 'magiques' : 'physiques'}.`
  const base: BaseRedigee = { id: c.id, couleur: COULEURS[g], pitch, forces, faiblesses, conseilsSorts }

  const rb = construireRunesBuild(c, role, p, g)
  const k = combos(c.id, p)
  const o = ordre(c.id)
  const aCompleter: string[] = []
  if (rb.manque) aCompleter.push(`runes, objets et sorts d’invocateur rédigés pour ${c.nom} (champion récent ou retravaillé : pas de recommandation fiable rédigée)`)
  if (rb.repris) aCompleter.push(`runes et objets propres à ce rôle (repris de ${c.nom} en ${NOM_ROLE[rb.repris]})`)
  if (!o) aCompleter.push('ordre de montée des compétences')
  if (p.sorts.some((s) => s.source === 'riot')) aCompleter.push(`nature précise de ${phrase(p.sorts.filter((s) => s.source === 'riot').map((s) => s.touche))} (lue dans la description officielle, moins détaillée)`)

  const variante: Variante = {
    champion: c.id,
    role,
    enBref: enBref(role, p, g),
    ordreCompetences: o ?? 'Pas encore rédigé : suis l’ordre proposé dans le client du jeu.',
    sortsInvocateur: rb.invocateurs.length ? rb.invocateurs : ['Saut éclair', role === 'jungle' ? 'Châtiment' : role === 'bot' ? 'Soins' : role === 'top' ? 'Téléportation' : 'Embrasement'],
    runes: rb.runes,
    builds: rb.builds,
    objectifsDebut: objectifsDebut(role, p, k),
    phases: phases(role, p, g),
    combos: k,
    matchups: [],
    erreursFrequentes: erreurs(p, role),
    exercices: exercices(p, role, k),
    sources: [SOURCE_FICHE],
    aCompleter: aCompleter.length ? aCompleter : undefined,
  }
  return { base, variante, genre: g }
}
