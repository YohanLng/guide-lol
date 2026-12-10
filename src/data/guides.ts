// Catalogue de tous les champions, variantes par rôle et liste des matchups.
// Identité et sorts : Data Dragon (Riot). Rôles : Meraki Analytics (taux de jeu par rôle).
import roster from './generes/roster.json'
import { normaliser, slug } from '../lib/texte'
import { ROLES, estRole, roleParId } from './roles'
import { baseRedigee, variantes, varianteRedigee } from './variantes'
import type { ChampionCatalogue, CompetencesOfficielles, Matchup, RoleId, Variante } from './types'

export const catalogue = roster.champions as ChampionCatalogue[]
export const metaCatalogue = roster.meta as {
  version: string // version Data Dragon, ex. 16.24.1
  patch: string // patch Riot correspondant, ex. 26.24
  roles: { source: string; patch: string }
}

const parId = new Map(catalogue.map((c) => [c.id, c]))
const parNom = new Map(catalogue.map((c) => [slug(c.nom), c]))
export const championParId = (id: string) => parId.get(id.toLowerCase())
export const championParNom = (nom: string) => parNom.get(slug(nom))

const RANG = { principal: 0, secondaire: 1, niche: 2 } as const
/** Rôles d'un champion : principal d'abord, puis secondaires (par taux de jeu), puis choix de niche. */
export const rolesDe = (c: ChampionCatalogue) => [...c.roles].sort((a, b) => RANG[a.niveau] - RANG[b.niveau] || (b.taux ?? 0) - (a.taux ?? 0))
export const rolePrincipal = (c: ChampionCatalogue): RoleId | undefined => rolesDe(c)[0]?.role
export const joueRole = (c: ChampionCatalogue, r: RoleId) => c.roles.find((x) => x.role === r)

export const championsDuRole = (r: RoleId) => catalogue.filter((c) => joueRole(c, r))

/** Guide détaillé = au moins une variante rédigée. */
export const aUnGuide = (id: string) => variantes.some((v) => v.champion === id)
export { baseRedigee, varianteRedigee, variantes }

export const iconeObjet = (id: string) => `https://ddragon.leagueoflegends.com/cdn/${metaCatalogue.version}/img/item/${id}.png`
export const portrait = (riot: string) => `https://ddragon.leagueoflegends.com/cdn/${metaCatalogue.version}/img/champion/${riot}.png`

/** Recherche par nom, insensible aux accents et à la ponctuation (« kai sa » trouve Kai'Sa). */
export function filtrerParNom(liste: ChampionCatalogue[], q: string) {
  const n = normaliser(q)
  if (!n) return liste
  const compact = n.replace(/ /g, '')
  return liste.filter((c) => {
    const nom = normaliser(c.nom)
    return nom.includes(n) || nom.replace(/ /g, '').includes(compact)
  })
}

// ---------- compétences officielles : fichier lourd, chargé seulement à l'ouverture d'une fiche ----------
let competences: Promise<Record<string, CompetencesOfficielles>> | null = null
export function chargerCompetences() {
  competences ??= import('./generes/competences.json').then((m) => m.default as Record<string, CompetencesOfficielles>)
  return competences
}

// ---------- matchups ----------
export type StatutMatchup = 'analyse' | 'statistique' | 'calcul'
export const STATUTS: Record<StatutMatchup, string> = {
  analyse: 'Analyse rédigée',
  statistique: 'Statistique sourcée',
  calcul: 'Analyse calculée',
}

export interface EntreeMatchup {
  adversaire: ChampionCatalogue
  role: RoleId // rôle joué par l'adversaire
  statut: StatutMatchup
  analyse?: Matchup
  /** Analyse écrite du point de vue de l'adversaire (sens inverse), si elle existe. */
  inverse?: { variante: Variante; matchup: Matchup }
  rare: boolean // l'adversaire joue ce rôle seulement en choix de niche
}

export interface GroupeMatchups {
  id: string
  titre: string
  explication: string
  entrees: EntreeMatchup[]
}

function entree(c: ChampionCatalogue, v: Variante | undefined, adv: ChampionCatalogue, roleAdv: RoleId): EntreeMatchup {
  const analyse = v?.matchups.find((m) => slug(m.adversaire) === slug(adv.nom))
  const vAdv = varianteRedigee(adv.id, roleAdv)
  const mInv = vAdv?.matchups.find((m) => slug(m.adversaire) === slug(c.nom))
  return {
    adversaire: adv,
    role: roleAdv,
    statut: analyse ? 'analyse' : 'calcul',
    analyse,
    inverse: vAdv && mInv ? { variante: vAdv, matchup: mInv } : undefined,
    rare: joueRole(adv, roleAdv)?.niveau === 'niche',
  }
}

function liste(c: ChampionCatalogue, v: Variante | undefined, roleAdv: RoleId): EntreeMatchup[] {
  const adv = championsDuRole(roleAdv)
  // Une analyse écrite contre un champion hors de la liste du rôle reste visible.
  if (v?.role === roleAdv)
    for (const m of v.matchups) {
      const x = championParNom(m.adversaire)
      if (x && !adv.includes(x)) adv.push(x)
    }
  const ordre = { analyse: 0, statistique: 1, calcul: 2 }
  return adv
    .map((a) => entree(c, v, a, roleAdv))
    .sort((a, b) => ordre[a.statut] - ordre[b.statut] || Number(a.rare) - Number(b.rare) || a.adversaire.nom.localeCompare(b.adversaire.nom, 'fr'))
}

/** Adversaires à regarder pour un champion dans un rôle, construits depuis le catalogue des rôles. */
export function groupesMatchups(c: ChampionCatalogue, role: RoleId): GroupeMatchups[] {
  const v = varianteRedigee(c.id, role)
  if (role === 'bot' || role === 'support') {
    const carry: GroupeMatchups = {
      id: 'carry',
      titre: 'Carry adverse',
      explication:
        role === 'bot'
          ? 'Ton adversaire direct pour les sbires. Son support change le duel : regarde aussi la liste des supports.'
          : 'Le carry que tu gênes et que ton carry affronte. Ton rôle : l’empêcher de farmer tranquillement et le punir quand il s’avance.',
      entrees: liste(c, v, 'bot'),
    }
    const support: GroupeMatchups = {
      id: 'support',
      titre: 'Support adverse',
      explication:
        role === 'bot'
          ? 'Le support adverse décide souvent quand le combat commence : un support qui engage t’oblige à reculer, un support qui protège rend son carry difficile à tuer.'
          : 'Ton vis-à-vis direct : vous vous disputez la vision, les buissons et le moment d’engager.',
      entrees: liste(c, v, 'support'),
    }
    return role === 'bot' ? [carry, support] : [support, carry]
  }
  const titres: Record<'top' | 'mid' | 'jungle', [string, string]> = {
    top: ['Adversaires en voie du haut', 'Ton vis-à-vis direct pour toute la phase de voie.'],
    mid: ['Adversaires en voie du milieu', 'Ton vis-à-vis direct pour toute la phase de voie.'],
    jungle: [
      'Junglers adverses',
      'Le duel se joue autrement : premier tour de jungle, risque d’invasion, escarmouches et contestation des objectifs.',
    ],
  }
  const [titre, explication] = titres[role]
  return [{ id: role, titre, explication, entrees: liste(c, v, role) }]
}

/**
 * Clé de favori d'un matchup. Mid : format historique (V1), pour garder les favoris existants.
 * Top et jungle : matchup:<champion>/<rôle>/<adversaire>. Bot et support : on ajoute le rôle de l'adversaire.
 */
export function cleMatchup(champion: string, role: RoleId, adversaire: string, roleAdv: RoleId = role) {
  if (role === 'mid') return `matchup:${champion}/${slug(adversaire)}`
  if (role === 'bot' || role === 'support') return `matchup:${champion}/${role}/${roleAdv}/${slug(adversaire)}`
  return `matchup:${champion}/${role}/${slug(adversaire)}`
}

/** Inverse de cleMatchup (partie après « matchup: »). */
export function lireCleMatchup(id: string): { champion: string; role: RoleId; roleAdv: RoleId; adversaire: string } | null {
  const p = id.split('/')
  const estR = (x: string): x is RoleId => ROLES.some((r) => r.id === x)
  if (p.length === 2) return { champion: p[0], role: 'mid', roleAdv: 'mid', adversaire: p[1] }
  if (p.length === 3 && estR(p[1])) return { champion: p[0], role: p[1], roleAdv: p[1], adversaire: p[2] }
  if (p.length === 4 && estR(p[1]) && estR(p[2])) return { champion: p[0], role: p[1], roleAdv: p[2], adversaire: p[3] }
  return null
}

/** Chiffres de couverture, calculés et non saisis à la main. */
export function couvertureGuides() {
  let variantesPossibles = 0
  let analyses = 0
  let calcules = 0
  for (const c of catalogue)
    for (const r of c.roles) {
      variantesPossibles++
      for (const g of groupesMatchups(c, r.role))
        for (const e of g.entrees) e.statut === 'analyse' ? analyses++ : calcules++
    }
  return {
    champions: catalogue.length,
    sansRole: catalogue.filter((c) => c.roles.length === 0).map((c) => c.nom),
    guidesDetailles: new Set(variantes.map((v) => v.champion)).size,
    variantesRedigees: variantes.length,
    variantesPossibles,
    analyses,
    statistiques: 0,
    calcules,
  }
}

export const nomRole = (r: RoleId) => roleParId[r].nom
export { ROLES, roleParId }

/**
 * Adresses : #/guides/<champion>[/<rôle>][/<onglet>][/<cible…>].
 * Sans rôle, le rôle principal s'ouvre : les anciennes adresses (#/guides/fizz/matchups/Zed) restent valides.
 */
export function analyserGuide(reste: (string | undefined)[]): { role?: RoleId; onglet?: string; cible: string[] } {
  const [a, ...suite] = reste
  if (estRole(a)) return { role: a, onglet: suite[0], cible: suite.slice(1).filter((x): x is string => !!x) }
  return { onglet: a, cible: suite.filter((x): x is string => !!x) }
}

