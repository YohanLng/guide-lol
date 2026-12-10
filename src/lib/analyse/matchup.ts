// Matchup calculé : croise le kit de ton champion avec celui de l'adversaire.
// Chaque conseil naît d'une interaction précise entre un de tes sorts et un des siens (ou de vos statistiques) :
// face au même adversaire, deux champions différents obtiennent donc des conseils différents.
// Aucune statistique de victoire, aucune note de difficulté : uniquement des faits de kit et ce qu'ils impliquent.
import type { RoleId } from '../../data/types'
import {
  aControleDur, armureNiveau, controlesDurs, estFuite, estTir, melee, pvNiveau, ralentit, recharge1 as rc1, rmNiveau, sortsDe, typeDegats, ult,
  type Profil, type SortProfil,
} from './profil'
import { choix, duree, listeControles, majuscule, nb, phrase, recharge, recharge1, ref } from './texte'

export type Theme = 'portee' | 'controles' | 'esquive' | 'projectiles' | 'niveau6' | 'soins' | 'objets' | 'ressource' | 'vision' | 'echanges'
export const THEMES: Record<Theme, string> = {
  portee: 'Distance et placement',
  echanges: 'Échanges et recharges',
  controles: 'Ses contrôles contre tes fuites',
  esquive: 'Tes contrôles contre ses fuites',
  projectiles: 'Projectiles et boucliers',
  niveau6: 'À partir du niveau 6',
  soins: 'Soins et boucliers',
  ressource: 'Ressources',
  vision: 'Vision',
  objets: 'Objets',
}

export interface ConseilCalcule {
  theme: Theme
  type: 'danger' | 'fenetre' | 'info'
  texte: string
  poids: number // ordre d'importance (plus haut = affiché d'abord)
}

export interface Comparaison {
  libelle: string
  moi: string
  lui: string
  avantage: 'moi' | 'lui' | null
}

export interface ChampionAnalyse {
  id: string
  nom: string
  p: Profil
}

export interface MatchupCalcule {
  resume: string
  niveaux1a5: string
  dangers: string[]
  fenetres: string[]
  objets?: string
  conseils: ConseilCalcule[]
  comparatif: Comparaison[]
  riotContre: string[]
  approximatif: string[] // sorts dont la nature a été lue dans la description Riot (moins précise)
}

/** Champions désignés au féminin dans les textes officiels français (accord des pronoms). */
export const FEMININ = new Set([
  'ahri', 'akali', 'ambessa', 'anivia', 'annie', 'ashe', 'aurora', 'belveth', 'briar', 'caitlyn', 'camille', 'cassiopeia', 'diana', 'elise',
  'evelynn', 'fiora', 'gwen', 'illaoi', 'irelia', 'janna', 'jinx', 'kaisa', 'kalista', 'karma', 'katarina', 'kayle', 'leblanc', 'leona',
  'lillia', 'lissandra', 'lulu', 'lux', 'mel', 'missfortune', 'morgana', 'naafiri', 'nami', 'neeko', 'nidalee', 'nilah', 'orianna', 'poppy',
  'qiyana', 'quinn', 'rell', 'renata', 'riven', 'samira', 'sejuani', 'senna', 'seraphine', 'shyvana', 'sivir', 'sona', 'soraka', 'syndra',
  'taliyah', 'tristana', 'vayne', 'vex', 'vi', 'xayah', 'yunara', 'yuumi', 'zeri', 'zoe', 'zyra',
])

/** Remplace les marques de pronom (⟨il⟩, ⟨le⟩…) selon le genre de l'adversaire. */
export function accorder(t: string, fem: boolean) {
  const m: Record<string, [string, string]> = {
    '⟨il⟩': ['il', 'elle'], '⟨Il⟩': ['Il', 'Elle'], '⟨le⟩': ['le', 'la'], "⟨qu'il⟩": ["qu'il", "qu'elle"], '⟨qu’il⟩': ['qu’il', 'qu’elle'], "⟨s'il⟩": ["s'il", 'si elle'],
    '⟨de lui⟩': ['de lui', 'd’elle'], '⟨lui⟩': ['lui', 'elle'],
  }
  return t.replace(/⟨[^⟩]+⟩/g, (x) => (m[x] ? m[x][fem ? 1 : 0] : x))
}

const OBJET = {
  antisoinPhysique: 'Marque du bourreau',
  antisoinMagique: 'Orbe de l’oubli',
  antisoinTank: 'Armure roncière',
  balise: 'Balise de contrôle',
  zhonya: 'Sablier de Zhonya',
  banshee: 'Voile de la banshee',
  mercure: 'Sandales de Mercure',
  acier: 'Coques en acier',
  malmortius: 'Gueule de Malmortius',
  negatron: 'Manteau de Négatron',
  armure: 'Cotte de mailles',
}

export const estTank = (p: Profil) => (p.archetypes ?? []).some((a) => ['TANK', 'VANGUARD', 'WARDEN', 'JUGGERNAUT'].includes(a))
export const estMage = (p: Profil) => p.adaptatif === 'magique' && !estTank(p)
export const estTireur = (p: Profil) => (p.archetypes ?? []).includes('MARKSMAN')

/** Meilleure fuite : la ruée ou l'invulnérabilité qui revient le plus vite (hors R si possible). */
export function meilleureFuite(p: Profil): SortProfil | undefined {
  const f = p.sorts.filter(estFuite).sort((a, b) => Number(a.touche === 'R') - Number(b.touche === 'R') || Number(!b.intouchable) - Number(!a.intouchable) || rc1(a) - rc1(b))
  return f[0]
}

/** Peut-on raisonnablement garder ce sort pour répondre à celui-là ? (pas un R pour un sort de 4 s) */
const reponseRaisonnable = (fuite: SortProfil, menace: SortProfil) =>
  menace.touche === 'R' || (fuite.touche !== 'R' && rc1(fuite) <= Math.max(3 * rc1(menace), 12))

/** Portée de dégâts la plus longue hors R. */
export const porteeMax = (p: Profil) => Math.max(p.stats.portee, ...sortsDe(p, true).filter((s) => s.degats && s.portee).map((s) => s.portee![0]))

/** « ton Z (Lucioles, 9 s) » */
const refCd = (s: SortProfil, qui: 'ton' | 'son') => `${qui} ${s.touche} (${s.nom}${recharge1(s) ? `, ${recharge1(s)}` : ''})`

/** Sort d'échange : sort de base qui inflige des dégâts et revient le plus vite. */
export function sortEchange(p: Profil): SortProfil | undefined {
  return sortsDe(p, true)
    // un sort à bascule (changement d'arme, aura) n'est pas un sort d'échange
    .filter((s) => s.degats && !s.bascule && rc1(s) > 0)
    .sort((a, b) => rc1(a) - rc1(b))[0]
}

/** Outil clé de l'adversaire en début de partie : son contrôle dur le plus fréquent, sinon sa ruée, sinon son sort d'échange. */
function outilCle(p: Profil): SortProfil | undefined {
  const base = sortsDe(p, true).filter((s) => rc1(s) > 0)
  return (
    base.filter(aControleDur).sort((a, b) => rc1(a) - rc1(b))[0] ??
    base.filter((s) => s.deplacement).sort((a, b) => rc1(a) - rc1(b))[0] ??
    sortEchange(p)
  )
}

const libelleSorts = (l: SortProfil[], qui: 'ton' | 'son') => phrase(l.map((s) => `${qui === 'ton' ? 'ton' : 'son'} ${s.touche} (${s.nom}, ${recharge1(s) || 'sans recharge'})`))

export function calculerMatchup(moi: ChampionAnalyse, lui: ChampionAnalyse, role: RoleId, roleLui: RoleId = role): MatchupCalcule {
  const A = moi.p
  const B = lui.p
  const N = lui.nom
  const g = `${moi.id}|${lui.id}|${role}|${roleLui}`
  const conseils: ConseilCalcule[] = []
  const fem = FEMININ.has(lui.id)
  const accord = (t: string) => accorder(t, fem)
  const ajouter = (theme: Theme, type: ConseilCalcule['type'], poids: number, texte: string) => conseils.push({ theme, type, poids, texte: accord(texte) })

  const aMelee = melee(A)
  const bMelee = melee(B)
  const dPortee = A.stats.portee - B.stats.portee
  const fuiteA = meilleureFuite(A)
  const fuiteB = meilleureFuite(B)
  
  const ruéesB = sortsDe(B, true).filter((s) => s.deplacement)
  const ruéesA = sortsDe(A, true).filter((s) => s.deplacement)
  const ccA = A.sorts.filter(aControleDur)
  const ccB = B.sorts.filter(aControleDur)
  const intouchB = B.sorts.filter((s) => s.intouchable)
  const intouchA = A.sorts.filter((s) => s.intouchable)
  const imparB = B.sorts.filter((s) => s.imparable)
  const imparA = A.sorts.filter((s) => s.imparable)
  const bouclierSortA = A.sorts.filter((s) => s.bouclierSort)
  const bouclierSortB = B.sorts.filter((s) => s.bouclierSort)
  const murA = A.sorts.filter((s) => s.bloqueProjectiles)
  const murB = B.sorts.filter((s) => s.bloqueProjectiles)
  const projA = A.sorts.filter((s) => s.projectile && s.degats)
  const projB = B.sorts.filter((s) => s.projectile && s.degats)

  const ech = sortEchange(A)
  const cle = outilCle(B)
  const ccAPrefere = ccA.find((x) => x.touche !== 'R') ?? ccA[0]
  /** Sort qui fait le plus mal : sort de base offensif à la plus longue recharge. */
  const burstA = sortsDe(A, true).filter((x) => x.degats).sort((a, b) => rc1(b) - rc1(a))[0] ?? ech
  const signatureA = ccAPrefere ?? burstA ?? ech ?? A.sorts[0]
  const defensifsA = A.sorts.filter((x) => x.bouclier || x.soin || x.bouclierSort || (x.vitesse && !x.degats))
  const longA = (n: number) => sortsDe(A, true).filter((x) => x.degats && x.portee && x.portee[0] > n).sort((a, b) => b.portee![0] - a.portee![0])[0]

  // ---------- distance ----------
  if (!aMelee && bMelee) {
    const retour = ruéesB.length ? `Pour revenir au contact, ⟨il⟩ compte sur ${libelleSorts(ruéesB, 'son')} : quand ${ruéesB.length > 1 ? 'elles sont utilisées' : 'elle est utilisée'}, c'est le moment de ${ref(signatureA, 'ton')}.` : `⟨Il⟩ n'a aucune ruée avant son R : ⟨il⟩ doit marcher jusqu'à toi.`
    ajouter('portee', 'fenetre', 90, `Tu as ${A.stats.portee} de portée d'attaque contre ${B.stats.portee} pour ${N} : frappe-⟨le⟩ chaque fois ⟨qu'il⟩ s'approche d'un sbire pour le prendre. ${retour}`)
  } else if (aMelee && !bMelee) {
    const acces = ruéesA.length
      ? `Tes moyens d'aller au contact : ${libelleSorts(ruéesA, 'ton')}. Ne les gaspille pas pour un sbire : ils te servent à engager ou à repartir.`
      : `Tu n'as aucune ruée avant ton R${ech ? ` : ton outil d'échange reste ${refCd(ech, 'ton')}` : ''}. Avance seulement quand ${N} a utilisé ${outilCle(B) ? ref(outilCle(B)!, 'son') : 'ses sorts'} ou quand ton jungler arrive.`
    ajouter('portee', 'danger', 90, `${N} te touche à ${B.stats.portee} de distance, toi à ${A.stats.portee}. ${acces}`)
  } else if (!aMelee && !bMelee && Math.abs(dPortee) >= 50) {
    if (dPortee > 0) ajouter('portee', 'fenetre', 70, `Tu as ${dPortee} de portée d'attaque de plus que ${N} (${A.stats.portee} contre ${B.stats.portee}) : place-toi juste à la limite pour ⟨le⟩ toucher sans ⟨qu'il⟩ puisse répondre avec ses attaques de base${ech ? `, et ajoute ${refCd(ech, 'ton')} quand ⟨il⟩ s'avance` : ''}.`)
    else ajouter('portee', 'danger', 70, `${N} a ${-dPortee} de portée d'attaque de plus que toi (${B.stats.portee} contre ${A.stats.portee}) : chaque sbire que tu prends à sa portée te coûte des PV. Prends les sbires avec ${sortEchange(A) ? ref(sortEchange(A)!, 'ton') : 'tes sorts'} quand ⟨il⟩ est loin.`)
  } else if (aMelee && bMelee) {
    const txt = Math.abs(dPortee) >= 25
      ? `${dPortee > 0 ? `Tu as ${dPortee} de portée d'attaque de plus que ${N}` : `${N} a ${-dPortee} de portée d'attaque de plus que toi`} (${A.stats.portee} contre ${B.stats.portee}) : ${dPortee > 0 ? `dans un échange d’attaques de base, recule d’un pas après chaque coup${ech ? ` et garde ${ref(ech, 'ton')} pour finir l'échange` : ''}` : `n’échange pas aux attaques de base seules, passe par ${ech ? ref(ech, 'ton') : 'tes sorts'}`}.`
      : `Vous avez la même portée de mêlée (${A.stats.portee} contre ${B.stats.portee}) : l'échange se gagne sur les recharges${ech && cle ? `, ${refCd(ech, 'ton')} contre ${refCd(cle, 'son')}` : ''}.`
    ajouter('portee', 'info', 40, txt)
  }

  // ---------- ses contrôles contre tes fuites ----------
  for (const s of ccB) {
    const cs = controlesDurs(s)
    const horsPortee = s.portee && !aMelee && A.stats.portee > s.portee[0] + 50
    const quoi = `${majuscule(ref(s, 'son'))} : ${listeControles(cs)}${recharge(s) ? `, recharge ${recharge(s)}` : ''}.`
    const poidsBase = s.touche === 'R' ? 70 : 80
    if (s.bloqueParSbires) {
      ajouter('controles', 'danger', poidsBase + 6, `${quoi} Il s'arrête sur le premier ennemi touché : ${aMelee ? 'quand tu vas au contact, passe par un angle où tes sbires restent entre vous' : 'reste derrière tes sbires et ⟨il⟩ ne peut pas te toucher sans s’avancer'}.`)
      continue
    }
    if (horsPortee) {
      ajouter('controles', 'fenetre', poidsBase + 4, `${quoi} Il porte à ${s.portee![0]}, ta portée d'attaque est de ${A.stats.portee}${longA(s.portee![0]) ? ` et ${ref(longA(s.portee![0])!, 'ton')} porte à ${longA(s.portee![0])!.portee![0]}` : ''} : frappe-⟨le⟩ depuis la limite de ta portée et ⟨il⟩ devra s'avancer pour te toucher.`)
      continue
    }
    const u = intouchA.sort((a, b) => rc1(a) - rc1(b))[0]
    if (estTir(s)) {
      if (u && reponseRaisonnable(u, s)) {
        const souvent = rc1(u) > 2 * rc1(s) && s.touche !== 'R'
        ajouter('controles', 'danger', poidsBase + 8, `${quoi} C'est un tir : ${refCd(u, 'ton')} te rend intouchable. ${souvent ? `Il revient bien plus vite que ton sort : garde ${u.touche} pour le lancer qui te contrôlerait vraiment, pas pour chaque lancer.` : 'Garde-le pour passer à travers, au lieu de l’utiliser pour attaquer.'}`)
      } else if (fuiteA?.deplacement && reponseRaisonnable(fuiteA, s)) {
        ajouter('controles', 'danger', poidsBase + 6, `${quoi} C'est un tir : garde ${refCd(fuiteA, 'ton')} pour l'esquiver de côté. Si tu l'utilises pour attaquer, tu n'as plus de réponse jusqu'à son retour.`)
      } else if (bouclierSortA.some(() => s.bloquableBouclier)) {
        ajouter('controles', 'danger', poidsBase + 6, `${quoi} ${majuscule(ref(bouclierSortA[0], 'ton'))} l'annule : déclenche-le au moment où le sort part.`)
      } else {
        ajouter('controles', 'danger', poidsBase + 4, `${quoi} C'est un tir${fuiteA ? ` qui revient trop souvent pour ${refCd(fuiteA, 'ton')}` : ' et tu n’as aucune ruée pour l’esquiver'} : déplace-toi en biais plutôt qu'en ligne droite et reste hors de sa portée${s.portee ? ` (${s.portee[0]})` : ''} tant ⟨qu'il⟩ l'a.${defensifsA.length ? ` Si ce sort te touche, ${phrase(defensifsA.map((x) => ref(x, 'ton')))} t'aide à encaisser la suite.` : ''}`)
      }
    } else if (s.ciblage === 'cible') {
      const parade = bouclierSortA.find(() => s.bloquableBouclier)
      ajouter('controles', 'danger', poidsBase + 5, `${quoi} Il est ciblé : aucun déplacement ne l'esquive${parade ? `, mais ${ref(parade, 'ton')} l'annule` : ''}. ${s.portee ? `Reste à plus de ${s.portee[0]} ⟨de lui⟩ quand ⟨il⟩ l'a.` : 'Reste loin ⟨de lui⟩ quand ⟨il⟩ l’a.'}`)
    } else {
      ajouter('controles', 'danger', poidsBase, `${quoi} Il agit autour ⟨de lui⟩${s.portee ? ` (${s.portee[0]})` : ''} : ${fuiteA && reponseRaisonnable(fuiteA, s) ? `${ref(fuiteA, 'ton')} te permet d'en sortir si tu le gardes` : 'ne reste pas collé à ⟨lui⟩ quand ⟨il⟩ l’a'}.`)
    }
  }
  if (imparA.length && ccB.length)
    ajouter('controles', 'fenetre', 55, `${majuscule(phrase(imparA.map((s) => ref(s, 'ton'))))} te rend insensible aux contrôles : déclenche-le avant d'entrer dans la portée de ${phrase(ccB.map((s) => ref(s, 'son')))}.`)
  if (!fuiteA && ccB.length >= 2)
    ajouter('controles', 'danger', 75, `Tu n'as ni ruée ni invulnérabilité, et ${N} a ${ccB.length} sorts de contrôle dur : ton placement est ta seule défense. Garde ${defensifsA.length ? phrase(defensifsA.map((x) => ref(x, 'ton'))) : 'ton Saut éclair'} pour la première chaîne de contrôles${ccAPrefere ? `, et réponds avec ${ref(ccAPrefere, 'ton')}` : ''}.`)

  const attaquesA = aMelee || estTireur(A) || A.adaptatif === 'physique'
  for (const s of B.sorts.filter((x) => (x.controles ?? []).some((c) => c.type === 'aveuglement' || c.type === 'desarmement')))
    if (attaquesA)
      ajouter('controles', 'danger', 64, `${majuscule(ref(s, 'son'))} empêche tes attaques de base de toucher (${listeControles((s.controles ?? []).filter((c) => c.type === 'aveuglement' || c.type === 'desarmement'))}, recharge ${recharge(s)}) : n'engage pas l'échange tant qu'il est disponible, ${sortEchange(A) ? `et compte sur ${ref(sortEchange(A)!, 'ton')} pour tes dégâts` : 'et recule le temps qu’il passe'}.`)
  const cloueB = B.sorts.filter((x) => (x.controles ?? []).some((c) => c.type === 'cloue'))
  if (cloueB.length && A.sorts.some((x) => x.deplacement))
    ajouter('controles', 'danger', 62, `${majuscule(phrase(cloueB.map((s) => ref(s, 'son'))))} te cloue au sol : dans sa zone, ${phrase(A.sorts.filter((x) => x.deplacement).map((x) => ref(x, 'ton')))} ne ${A.sorts.filter((x) => x.deplacement).length > 1 ? 'fonctionnent' : 'fonctionne'} plus. Utilise tes ruées avant d'y entrer, ou sors-en à pied.`)

  // ---------- tes contrôles contre ses fuites ----------
  const sansFuite: SortProfil[] = []
  const absorbes: SortProfil[] = []
  for (const s of ccA) {
    const cs = controlesDurs(s)
    const base = `${majuscule(ref(s, 'ton'))}, ${listeControles(cs)},`
    if (intouchB.length) {
      const u = intouchB.sort((a, b) => rc1(a) - rc1(b))[0]
      ajouter('esquive', 'fenetre', 78, `${base.slice(0, -1)} : ${ref(u, 'son')} ⟨le⟩ rend intouchable. Lance ton contrôle juste après ⟨qu'il⟩ l'a utilisé : ⟨il⟩ a alors ${recharge1(u) || 'une longue recharge'} sans cette protection.`)
    } else if (estTir(s) && ruéesB.length) {
      const r = ruéesB.sort((a, b) => rc1(a) - rc1(b))[0]
      ajouter('esquive', 'fenetre', 74, `${base} est un tir, et ${N} peut l'éviter avec ${ref(r, 'son')} (${recharge1(r) || 'sans recharge'}). Vise le point d'arrivée de sa ruée, ou attends qu'elle soit en recharge.`)
    } else if (estTir(s) && !ruéesB.length && !fuiteB) {
      sansFuite.push(s)
    } else if (s.ciblage === 'auto' || s.zone) {
      ajouter('esquive', 'fenetre', 70, `${base.slice(0, -1)} agit autour de toi${s.portee ? ` (${s.portee[0]})` : ''} : ${ruéesA.length ? `entre au contact avec ${ref(ruéesA[0], 'ton')}, puis lance-le` : 'il faut être collé à ⟨lui⟩ pour le placer'}${fuiteB ? `, de préférence quand ${N} a utilisé ${ref(fuiteB, 'son')}` : ''}.`)
    } else if (s.ciblage === 'cible') {
      ajouter('esquive', 'fenetre', 72, `${base} est ciblé : ${N} ne peut pas l'esquiver${bouclierSortB.length ? `, sauf avec ${ref(bouclierSortB[0], 'son')}` : ''}. Utilise-le quand ⟨il⟩ s'engage sur toi pour ⟨le⟩ punir.`)
    }
    if (s.bloqueParSbires && bMelee === false)
      ajouter('esquive', 'info', 45, `${majuscule(ref(s, 'ton'))} s'arrête sur le premier ennemi touché : si ${N} reste derrière ses sbires, attends ⟨qu'il⟩ sorte pour en prendre un.`)
    if (bouclierSortB.length && s.bloquableBouclier) absorbes.push(s)
  }
  if (sansFuite.length)
    ajouter('esquive', 'fenetre', 76, `${majuscule(phrase(sansFuite.map((s) => `${ref(s, 'ton')} (${listeControles(controlesDurs(s))})`)))} : ${N} n'a ni ruée ni invulnérabilité pour ${sansFuite.length > 1 ? 'les éviter' : 'l’éviter'}. Vise sa trajectoire quand ⟨il⟩ s'avance pour un sbire.`)
  if (absorbes.length)
    ajouter('esquive', 'danger', 70, `${majuscule(ref(bouclierSortB[0], 'son'))} absorbe ${phrase(absorbes.map((s) => ref(s, 'ton')))} (recharge ${recharge1(bouclierSortB[0]) || 'variable'}) : provoque-le d'abord avec un sort moins important, puis lance ton contrôle.`)
  const imparSeulB = imparB.filter((s) => !s.intouchable && !s.bouclierSort)
  if (imparSeulB.length && ccA.length)
    ajouter('esquive', 'danger', 66, `Pendant ${phrase(imparSeulB.map((s) => ref(s, 'son')))}, ${N} ignore ${phrase(ccA.map((s) => ref(s, 'ton')))} : ne gaspille pas tes contrôles à ce moment-là.`)
  if (!ccA.length && fuiteB)
    ajouter('esquive', 'info', 35, `Tu n'as pas de contrôle dur : tu ne peux pas empêcher ${N} de repartir avec ${ref(fuiteB, 'son')}. ${A.sorts.some(ralentit) ? `${majuscule(phrase(A.sorts.filter(ralentit).map((x) => ref(x, 'ton'))))} ralentit seulement : lance` : 'Lance'} ${burstA ? ref(burstA, 'ton') : 'ton combo'} quand ⟨il⟩ l'a déjà utilisé.`)

  // ---------- projectiles ----------
  if (murB.length && projA.length)
    ajouter('projectiles', 'danger', 72, `${majuscule(ref(murB[0], 'son'))} arrête les projectiles : ${phrase(projA.map((s) => ref(s, 'ton')))}. Il revient toutes les ${recharge1(murB[0])} : force-le avec un sort secondaire, puis lance ton sort important.`)
  if (murA.length && projB.length) {
    const cible = projB.find(aControleDur) ?? projB.find((s) => s.touche === 'R') ?? projB[0]
    ajouter('projectiles', 'fenetre', 72, `${majuscule(ref(murA[0], 'ton'))} arrête ${phrase(projB.map((s) => ref(s, 'son')))}. Garde-le surtout pour ${ref(cible, 'son')}.`)
  }

  // ---------- échanges et fenêtres de recharge ----------
  if (cle && rc1(cle) >= 6 && (aControleDur(cle) || cle.deplacement || (ech && rc1(cle) >= rc1(ech)))) {
    const fois = ech ? Math.floor(rc1(cle) / Math.max(1, rc1(ech))) : 0
    ajouter('echanges', 'fenetre', 68, `Après ${ref(cle, 'son')}, il lui faut ${recharge(cle)} pour le récupérer${ech ? ` ; ${ref(ech, 'ton')} revient en ${recharge1(ech)}${fois >= 2 ? ` : tu peux l'utiliser ${fois} fois pendant cette fenêtre` : ' : lance-le juste après le sien pour échanger sans réponse'}` : ''}.`)
  }
  for (const r of ruéesB.filter((x) => x !== cle && rc1(x) >= 10))
    ajouter('echanges', 'fenetre', 60, `${majuscule(ref(r, 'son'))} est sa ruée la plus longue à revenir (${recharge(r)}) : quand ⟨il⟩ l'utilise pour attaquer, ⟨il⟩ ne peut plus s'enfuir.${signatureA ? ` C'est le moment de ${ref(signatureA, 'ton')}.` : ''}`)
  if (ech && cle && cle !== ech && !conseils.some((c) => c.theme === 'echanges'))
    ajouter('echanges', 'info', 50, rc1(ech) < rc1(cle)
      ? `${majuscule(refCd(ech, 'ton'))} revient plus vite que ${refCd(cle, 'son')} : multiplie les petits échanges, et recule chaque fois que son sort est de nouveau disponible.`
      : `${majuscule(refCd(cle, 'son'))} revient plus vite que ${refCd(ech, 'ton')} : ne lance le tien que s'il touche à coup sûr, sinon ${N} gagne l'échange suivant.`)
  // poke : qui touche de plus loin avant le niveau 6
  const pmA = porteeMax(A)
  const pmB = porteeMax(B)
  const pokeA = sortsDe(A, true).filter((s) => s.degats && s.portee && s.portee[0] > pmB + 150 && s.portee[0] >= 700)
  const pokeB = sortsDe(B, true).filter((s) => s.degats && s.portee && s.portee[0] > pmA + 150 && s.portee[0] >= 700)
  if (pokeA.length)
    ajouter('echanges', 'fenetre', 66, `${majuscule(phrase(pokeA.map((s) => `${ref(s, 'ton')} (portée ${s.portee![0]})`)))} ${pokeA.length > 1 ? 'touchent' : 'touche'} plus loin que tout ce que ${N} a avant son R (au mieux ${pmB}) : harcèle-⟨le⟩ pendant ⟨qu'il⟩ prend ses sbires.`)
  if (pokeB.length)
    ajouter('echanges', 'danger', 66, `${majuscule(phrase(pokeB.map((s) => `${ref(s, 'son')} (portée ${s.portee![0]})`)))} ${pokeB.length > 1 ? 'te touchent' : 'te touche'} de plus loin que tout ce que tu as avant ton R (au mieux ${pmA}) : ne reste pas dans cette portée sans raison, et reviens au contact quand ${pokeB.length > 1 ? 'ces sorts sont' : 'ce sort est'} en recharge.`)

  // ---------- niveau 6 ----------
  const rA = ult(A)
  const rB = ult(B)
  const traitsR = (s: SortProfil) => [
    ...controlesDurs(s).map(duree),
    s.deplacement && (s.deplacement === 'teleportation' ? 'téléportation' : 'ruée'),
    s.intouchable && 'invulnérabilité',
    s.execution && 'exécution des cibles basses',
    s.global && 'portée globale',
    s.invisible && 'invisibilité',
  ].filter(Boolean) as string[]
  const tB = traitsR(rB)
  const mobiliteSeule = !!rB.deplacement && !aControleDur(rB) && !rB.intouchable && !rB.execution && !rB.global && !rB.invisible
  if (mobiliteSeule) {
    ajouter('niveau6', 'info', 58, `Dès son niveau 6, ${ref(rB, 'son')} lui donne une ${rB.deplacement === 'teleportation' ? 'téléportation' : 'ruée'} de plus (recharge ${recharge(rB)}) : ${ccAPrefere ? `lance ${ref(ccAPrefere, 'ton')} après ⟨qu'il⟩ l'a utilisé, sinon ⟨il⟩ s'en sert pour l'éviter` : 'attends ⟨qu’il⟩ l’ait utilisé avant de t’engager à fond'}.`)
  } else if (tB.length && !aControleDur(rB)) {
    const pR = rB.portee?.[0]
    const reponse = rB.ciblage === 'cible'
      ? pR && A.stats.portee > pR
        ? `Il est ciblé, portée ${pR} : ta portée d’attaque (${A.stats.portee}) est plus longue, continue de frapper depuis là quand tu es bas en PV`
        : fuiteA
          ? `Il est ciblé${pR ? ` (portée ${pR})` : ''} : garde ${ref(fuiteA, 'ton')} pour sortir de sa portée dès que tu passes bas en PV`
          : `Il est ciblé${pR ? ` (portée ${pR})` : ''} et tu frappes à ${A.stats.portee} : tu es dans sa zone à chaque attaque, quitte l’échange avant d’être bas en PV`
      : fuiteA
        ? `Garde ${ref(fuiteA, 'ton')} pour y répondre`
        : intouchA.length
          ? `Réponds avec ${ref(intouchA[0], 'ton')}`
          : `Garde ton Saut éclair pour y répondre`
    ajouter('niveau6', 'danger', 74, `Dès son niveau 6, ${ref(rB, 'son')} apporte ${phrase(tB)} (recharge ${recharge(rB)}). ${reponse}.`)
  }
  const tA = traitsR(rA)
  const echappeB = intouchB[0] ?? ruéesB.sort((a, b) => rc1(b) - rc1(a))[0] ?? (rB.deplacement ? rB : undefined)
  if (tA.length) {
    const cible = echappeB
      ? `${N} peut y échapper avec ${ref(echappeB, 'son')} : attends ⟨qu'il⟩ l'ait utilisé`
      : `${N} n'a ni ruée ni invulnérabilité pour y échapper`
    ajouter('niveau6', 'fenetre', 70, `Ton ${rA.touche} (${rA.nom}) apporte ${phrase(tA)}. ${cible}.`)
  }
  if (rB.global) ajouter('vision', 'info', 40, `${majuscule(ref(rB, 'son'))} porte sur toute la carte : quand ${N} disparaît de ta voie au niveau 6 ou plus, préviens tes coéquipiers.`)

  // ---------- soins et boucliers ----------
  const soinsB = [...B.sorts.filter((s) => s.soin), ...(B.passif.soin ? [{ ...B.passif, touche: 'P' } as unknown as SortProfil] : [])]
  if (soinsB.length) {
    const anti = estTank(A) ? OBJET.antisoinTank : A.adaptatif === 'magique' ? OBJET.antisoinMagique : OBJET.antisoinPhysique
    const nomS = soinsB.map((s) => (s.touche === ('P' as string) ? `son passif (${s.nom})` : ref(s, 'son')))
    ajouter('soins', 'info', 55, `${N} se soigne avec ${phrase(nomS)} : les petits échanges répétés ne suffisent pas. ${ech ? `Enchaîne ${ref(ech, 'ton')} avec tes autres sorts dans un même échange` : 'Fais tes échanges en une fois'}, et pense à ${anti} si tu prends l'avantage.`)
  }
  const bouclB = B.sorts.filter((s) => s.bouclier && !s.bouclierSort)
  if (bouclB.length)
    ajouter('soins', 'info', 48, `${majuscule(phrase(bouclB.map((s) => ref(s, 'son'))))} lui donne un bouclier : ${ccAPrefere && ccAPrefere.touche !== 'R' ? `lance ${ref(ccAPrefere, 'ton')} et tes dégâts après ⟨qu'il⟩ l'a utilisé` : `commence ton échange${ech ? ` avec ${ref(ech, 'ton')}` : ''} quand ce sort est en recharge`} (${recharge1(bouclB[0]) || 'recharge variable'}).`)

  // ---------- ressources ----------
  const mana = (p: Profil) => p.ressource === 'Mana'
  const coutA = sortsDe(A, true).reduce((t, x) => t + (x.cout?.[0] ?? 0), 0)
  if (mana(A) && !mana(B))
    ajouter('ressource', 'info', 38, `${N} n'utilise pas de mana (${B.ressource.toLowerCase()}) : ⟨il⟩ peut lancer ses sorts sans compter. Toi, ${coutA ? `tes trois sorts de base coûtent ${coutA} de mana au rang 1 : ` : ''}garde toujours de quoi lancer ${fuiteA && fuiteA.touche !== 'R' ? ref(fuiteA, 'ton') : ref(signatureA, 'ton')} avant d'échanger.`)
  else if (!mana(A) && mana(B))
    ajouter('ressource', 'fenetre', 42, `${N} dépend de son mana, toi non (${A.ressource.toLowerCase()}) : ⟨s'il⟩ lance ses sorts sur les sbires, son mana baisse vite et ses échanges deviennent plus rares. Toi, tu peux répéter ${ech ? ref(ech, 'ton') : 'tes sorts'} sans compter.`)

  // ---------- vision ----------
  const invisB = [...B.sorts.filter((s) => s.invisible), ...(B.passif.invisible ? [{ ...B.passif, touche: 'P' } as unknown as SortProfil] : [])]
  if (invisB.length)
    ajouter('vision', 'danger', 60, `${majuscule(phrase(invisB.map((s) => (s.touche === ('P' as string) ? `son passif (${s.nom})` : ref(s, 'son')))))} ⟨le⟩ rend invisible : achète une ${OBJET.balise} et pose-la là où ⟨il⟩ passe pour te rejoindre${aMelee ? '' : ' ; tes sorts de zone ⟨le⟩ touchent même invisible'}.`)

  // ---------- objets ----------
  const dB = typeDegats(B)
  const defense = dB === 'magique'
    ? estMage(A) ? OBJET.banshee : estTireur(A) ? OBJET.mercure : `${OBJET.mercure} ou ${A.adaptatif === 'physique' ? OBJET.malmortius : OBJET.negatron}`
    : dB === 'physique'
      ? estMage(A) ? OBJET.zhonya : `${OBJET.acier}${estTank(A) ? ` ou ${OBJET.armure}` : ''}`
      : 'un mélange d’armure et de résistance magique'
  const moment = estMage(A) && dB === 'physique'
    ? ` Active-le juste après ${ref(burstA ?? signatureA, 'ton')}, quand ${N} arrive sur toi.`
    : ` Achète-le tôt si ${N} te tue avant que tu aies pu lancer ${ref(signatureA, 'ton')}.`
  const objets = `${N} inflige surtout des dégâts ${dB === 'mixte' ? 'mixtes' : dB === 'physique' ? 'physiques' : 'magiques'}${ccB.length >= 2 && dB !== 'physique' ? ' et a beaucoup de contrôles' : ''} : si la voie se passe mal, ${defense} est la réponse défensive la plus directe pour toi.${moment}`
  ajouter('objets', 'info', 30, objets)

  // ---------- jungle : escarmouches et ganks ----------
  if (role === 'jungle' && roleLui === 'jungle') {
    const ganksB = ccB.filter((x) => x.touche !== 'R')
    ajouter('echanges', 'info', 52, ganksB.length
      ? `Ses ganks reposent sur ${phrase(ganksB.map((x) => refCd(x, 'son')))} : quand ${N} n'est plus visible, préviens la voie la plus proche${ccAPrefere ? ` et viens contre-ganker avec ${ref(ccAPrefere, 'ton')}` : ''}.`
      : `${N} n'a pas de contrôle dur avant son R pour ganker : ses ganks avant le niveau 6 dépendent des contrôles de tes adversaires en voie.${ccAPrefere ? ` Les tiens passent par ${ref(ccAPrefere, 'ton')} : c'est un avantage pour tes propres ganks.` : ''}`)
    ajouter('portee', 'info', 46, `Si vous vous croisez dans la jungle au niveau 3 : ${pvNiveau(A, 3)} PV et ${Math.round(A.stats.ad + A.stats.adNiv * 2 * 0.7375)} dégâts d'attaque pour toi, ${pvNiveau(B, 3)} PV et ${Math.round(B.stats.ad + B.stats.adNiv * 2 * 0.7375)} pour ${N} (statistiques de base, sans objets ni runes).`)
  }

  // ---------- synthèse ----------
  conseils.sort((a, b) => b.poids - a.poids)
  const dangers = conseils.filter((c) => c.type === 'danger').slice(0, 4).map((c) => c.texte)
  const fenetres = conseils.filter((c) => c.type === 'fenetre').slice(0, 4).map((c) => c.texte)

  const relation = !aMelee && bMelee
    ? choix(g, [`Tu as l'avantage de la distance face à ${N}`, `Tu tiens ${N} à distance`])
    : aMelee && !bMelee
      ? choix(g, [`${N} te touche de plus loin`, `${N} a l'avantage de la distance`])
      : !aMelee && !bMelee
        ? dPortee >= 50 ? `Tu as plus de portée que ${N}` : dPortee <= -50 ? `${N} a plus de portée que toi` : `Duel à distance égale contre ${N}`
        : `Duel au contact contre ${N}`
  const base = (l: SortProfil[]) => l.find((s) => s.touche !== 'R')
  const pivotMoi = base(intouchA) ?? base(A.sorts.filter(estFuite)) ?? base(ccA) ?? intouchA[0] ?? fuiteA ?? ccA[0]
  const moiControle = !!pivotMoi && aControleDur(pivotMoi) && !estFuite(pivotMoi)
  const pivotLui = moiControle
    ? (base(intouchB) ?? base(B.sorts.filter(estFuite)) ?? base(ccB) ?? cle)
    : (base(ccB) ?? ccB[0] ?? cle)
  const resume = pivotMoi && pivotLui && pivotMoi !== pivotLui
    ? `${relation} : tout tourne autour de ${ref(pivotMoi, 'ton')} face à ${ref(pivotLui, 'son')}.`
    : pivotLui
      ? `${relation} : joue autour de la recharge de ${ref(pivotLui, 'son')}.`
      : `${relation}.`

  const n1 = [
    `Niveau 1 : ${pvNiveau(A, 1)} PV pour toi contre ${pvNiveau(B, 1)} pour ${N}.`,
    ech ? `Ton sort d'échange est ${refCd(ech, 'ton')}.` : '',
    cle ? `Le sien est ${refCd(cle, 'son')} : ${rc1(cle) > (ech ? rc1(ech) : 0) ? 'échange quand ⟨il⟩ vient de l’utiliser, puis recule avant son retour' : 'il revient plus vite que le tien, alors ne lance le tien que s’il est sûr de toucher'}.` : '',
    !aMelee && bMelee ? 'Profite de ta portée pour ⟨le⟩ frapper à chaque sbire ⟨qu’il⟩ prend.' : aMelee && !bMelee ? 'Laisse-⟨le⟩ pousser vers ta tour si tu manques de PV : ⟨il⟩ devra s’approcher pour continuer.' : '',
  ].filter(Boolean).join(' ')

  const comparatif: Comparaison[] = [
    cmp('Portée d’attaque', A.stats.portee, B.stats.portee, true),
    cmp('PV au niveau 1', pvNiveau(A, 1), pvNiveau(B, 1), true),
    cmp('PV au niveau 6', pvNiveau(A, 6), pvNiveau(B, 6), true),
    cmp('Armure au niveau 6', armureNiveau(A, 6), armureNiveau(B, 6), true),
    cmp('Résistance magique au niveau 6', rmNiveau(A, 6), rmNiveau(B, 6), true),
    cmp('Vitesse de déplacement', A.stats.vitesse, B.stats.vitesse, true),
    { libelle: 'Contrôles durs', moi: resumeSorts(ccA), lui: resumeSorts(ccB), avantage: null },
    { libelle: 'Ruées et invulnérabilités', moi: resumeSorts(A.sorts.filter(estFuite)), lui: resumeSorts(B.sorts.filter(estFuite)), avantage: null },
    { libelle: 'Ralentissements', moi: resumeSorts(A.sorts.filter(ralentit)), lui: resumeSorts(B.sorts.filter(ralentit)), avantage: null },
    { libelle: 'Ressource', moi: A.ressource, lui: B.ressource, avantage: null },
  ]

  return {
    resume,
    niveaux1a5: accord(n1),
    dangers,
    fenetres,
    objets,
    conseils,
    comparatif,
    riotContre: B.conseilsContre ?? [],
    approximatif: [...A.sorts.filter((s) => s.source === 'riot').map((s) => `${moi.nom} ${s.touche}`), ...B.sorts.filter((s) => s.source === 'riot').map((s) => `${N} ${s.touche}`)],
  }
}

function cmp(libelle: string, a: number, b: number, plusEstMieux: boolean): Comparaison {
  const d = a - b
  return { libelle, moi: nb(a), lui: nb(b), avantage: Math.abs(d) < 1 ? null : (d > 0) === plusEstMieux ? 'moi' : 'lui' }
}

function resumeSorts(l: SortProfil[]) {
  return l.length ? l.map((s) => `${s.touche} ${s.nom}`).join(', ') : 'aucun'
}
