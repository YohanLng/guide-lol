// Profil chiffré d'un champion (généré par scripts/profils.mjs) et petites lectures utiles aux calculs.
// Chiffres : Data Dragon. Nature des sorts : Meraki Analytics, ou description officielle Riot si Meraki ne connaît pas le sort.

export type TypeControle =
  | 'etourdissement' | 'projection' | 'immobilisation' | 'charme' | 'peur' | 'provocation' | 'silence' | 'suppression'
  | 'sommeil' | 'metamorphose' | 'attraction' | 'cloue' | 'aveuglement' | 'desarmement' | 'ralentissement'

export interface Controle {
  type: TypeControle
  duree?: [number, number] // rang 1, rang max (secondes)
}

export interface SortProfil {
  touche: 'A' | 'Z' | 'E' | 'R'
  nom: string
  recharges: number[]
  portee?: [number, number]
  cout?: [number, number]
  charges?: number
  ciblage?: 'tir' | 'cible' | 'auto' | 'passif' | 'special'
  projectile?: boolean
  bloquableBouclier?: boolean
  degats?: 'physique' | 'magique' | 'mixte' | 'vrais'
  source: 'meraki' | 'riot'
  controles?: Controle[]
  deplacement?: 'ruee' | 'teleportation'
  franchitMurs?: boolean
  intouchable?: boolean
  invisible?: boolean
  bouclier?: boolean
  bouclierSort?: boolean
  bloqueProjectiles?: boolean
  soin?: boolean
  imparable?: boolean
  execution?: boolean
  degatsVrais?: boolean
  bloqueParSbires?: boolean
  global?: boolean
  vitesse?: boolean
  zone?: boolean
  /** Sort à activer/désactiver ou à changer de mode (recharge quasi nulle) : pas un sort d'échange. */
  bascule?: boolean
}

export interface Profil {
  stats: {
    portee: number
    pv: number
    pvNiv: number
    armure: number
    armureNiv: number
    rm: number
    rmNiv: number
    vitesse: number
    ad: number
    adNiv: number
    vitesseAttaque: number
    regenPv: number
  }
  ressource: string
  adaptatif?: 'physique' | 'magique'
  archetypes?: string[]
  notes?: Partial<Record<'degats' | 'robustesse' | 'controle' | 'mobilite' | 'utilite', number>>
  infoRiot?: { attack: number; defense: number; magic: number; difficulty: number }
  conseilsAllies?: string[]
  conseilsContre?: string[]
  passif: Omit<SortProfil, 'touche' | 'recharges' | 'source'> & { nom: string }
  sorts: SortProfil[]
  source: 'meraki' | 'riot'
}

export type Profils = Record<string, Profil>

// ---------- corrections connues (données sources incomplètes ou ambiguës) ----------
// Chaque ligne corrige un défaut de lecture automatique vérifié dans les descriptions officielles.
const PAS_INTOUCHABLE = { intouchable: undefined } as const
/** Sorts que le texte décrit avec un mouvement mais qui ne sont pas des ruées du lanceur (vitesse, allié déplacé, saut sans franchissement…). */
const PAS_RUEE = { deplacement: undefined, franchitMurs: undefined } as const
const SANS_CONTROLE = { controles: [] }
const CORRECTIONS: Record<string, Partial<Record<SortProfil['touche'] | 'P', Partial<SortProfil>>>> = {
  warwick: { Z: { global: undefined } },
  mel: { Z: { bloqueProjectiles: true, intouchable: undefined } }, // Réflexion : renvoie les projectiles
  twistedfate: { R: { bloqueProjectiles: undefined } },
  sivir: { E: { bouclierSort: true } },
  morgana: { E: { bouclierSort: true, bouclier: true } },
  nocturne: { Z: { bouclierSort: true } },
  // « untargetable » décrit le corps laissé derrière, un piège, une invocation ou un allié, pas le champion lui-même
  yone: { E: { intouchable: undefined, imparable: undefined } },
  shaco: { Z: PAS_INTOUCHABLE, R: PAS_INTOUCHABLE },
  caitlyn: { Z: PAS_INTOUCHABLE },
  elise: { Z: PAS_INTOUCHABLE },
  illaoi: { R: { ...PAS_INTOUCHABLE, ...PAS_RUEE } },
  monkeyking: { E: PAS_INTOUCHABLE },
  naafiri: { R: PAS_INTOUCHABLE },
  neeko: { Z: PAS_INTOUCHABLE },
  syndra: { Z: PAS_INTOUCHABLE },
  tahmkench: { R: PAS_INTOUCHABLE },
  urgot: { R: PAS_INTOUCHABLE },
  vladimir: { A: PAS_INTOUCHABLE },
  xinzhao: { R: PAS_INTOUCHABLE },
  kindred: { R: PAS_INTOUCHABLE, Z: PAS_RUEE },
  zilean: { R: PAS_INTOUCHABLE },
  galio: { R: PAS_INTOUCHABLE },
  pantheon: { E: PAS_INTOUCHABLE },
  aurora: { R: PAS_INTOUCHABLE },
  poppy: { R: PAS_INTOUCHABLE, Z: PAS_RUEE },
  kayn: { Z: PAS_INTOUCHABLE },
  teemo: { P: { invisible: true } },
  // ruées mal lues
  garen: { A: PAS_RUEE }, jax: { Z: PAS_RUEE }, lillia: { Z: PAS_RUEE },
  braum: { R: PAS_RUEE }, belveth: { Z: PAS_RUEE, R: PAS_RUEE }, akali: { Z: PAS_RUEE }, vi: { Z: PAS_RUEE },
  qiyana: { A: PAS_RUEE }, nilah: { A: PAS_RUEE }, samira: { A: PAS_RUEE }, azir: { Z: PAS_INTOUCHABLE, A: PAS_RUEE },
  kalista: { E: PAS_RUEE, R: { ...PAS_RUEE, ...SANS_CONTROLE, intouchable: undefined } }, hecarim: { E: PAS_RUEE }, yorick: { E: PAS_RUEE },
  // contrôles mal lus
  thresh: { Z: { ...PAS_RUEE, ...SANS_CONTROLE }, E: { controles: [{ type: 'projection' }, { type: 'ralentissement' }] } },
  // peur appliquée aux sbires et monstres seulement, pas aux champions ; Crampon attire sans projeter
  darius: { R: SANS_CONTROLE, E: { controles: [{ type: 'attraction' }, { type: 'ralentissement' }] } }, aatrox: { R: SANS_CONTROLE },
  reksai: { E: SANS_CONTROLE }, quinn: { R: SANS_CONTROLE }, taliyah: { R: SANS_CONTROLE }, ryze: { R: SANS_CONTROLE }, yuumi: { Z: SANS_CONTROLE },
  // sorts lus dans la description Riot (Meraki ne les détaille pas) : on complète ce que la description dit explicitement
  shyvana: { A: { zone: true, degatsVrais: undefined }, Z: { bouclier: true, vitesse: true, zone: true }, E: { ciblage: 'tir', projectile: true, controles: [{ type: 'ralentissement' }] }, R: { deplacement: 'ruee', controles: [{ type: 'peur' }] } },
  hwei: { A: { ciblage: 'tir', degats: 'magique' }, Z: { bouclier: true, vitesse: true }, E: { ciblage: 'tir', controles: [{ type: 'peur' }] } },
  bard: { R: { intouchable: undefined, global: undefined } },
  // sorts à bascule : changement d'arme ou aura activable
  jinx: { A: { bascule: true } }, amumu: { Z: { bascule: true } }, karthus: { E: { bascule: true } }, aphelios: { Z: { bascule: true } },
}
// ultimes à portée globale ou quasi globale (fusionnés avec les corrections déjà listées)
for (const id of ['shen', 'soraka', 'pantheon', 'ashe', 'jinx', 'ezreal', 'draven', 'gangplank', 'senna', 'karthus', 'twistedfate', 'nocturne']) {
  CORRECTIONS[id] = { ...CORRECTIONS[id], R: { ...CORRECTIONS[id]?.R, global: true } }
}

export function corriger(profils: Profils): Profils {
  for (const [id, c] of Object.entries(CORRECTIONS)) {
    const p = profils[id]
    if (!p) continue
    for (const [t, patch] of Object.entries(c)) {
      const s = t === 'P' ? (p.passif as SortProfil) : p.sorts.find((x) => x.touche === t)
      if (s) Object.assign(s, patch)
    }
  }
  return profils
}

let charge: Promise<Profils> | null = null
/** Fichier lourd (≈ 350 Ko) : chargé seulement à l'ouverture d'une fiche. */
export function chargerProfils() {
  charge ??= import('../../data/generes/profils.json').then((m) => corriger((m.default as unknown as { profils: Profils }).profils))
  return charge
}

// ---------- lectures ----------
export const DUR = new Set<TypeControle>(['etourdissement', 'projection', 'immobilisation', 'charme', 'peur', 'provocation', 'silence', 'suppression', 'sommeil', 'metamorphose', 'attraction'])
/** Contrôles qui empêchent de bouger ou d'agir (le ralentissement, l'aveuglement, le désarmement et « cloué au sol » n'en font pas partie). */
export const controlesDurs = (s: SortProfil) => (s.controles ?? []).filter((c) => DUR.has(c.type))
export const aControleDur = (s: SortProfil) => controlesDurs(s).length > 0
export const ralentit = (s: SortProfil) => (s.controles ?? []).some((c) => c.type === 'ralentissement')
export const estFuite = (s: SortProfil) => !!s.deplacement || !!s.intouchable
export const estTir = (s: SortProfil) => s.ciblage === 'tir'
export const melee = (p: Profil) => p.stats.portee <= 250
export const recharge1 = (s: SortProfil) => s.recharges[0] ?? 0
export const rechargeMax = (s: SortProfil) => s.recharges[s.recharges.length - 1] ?? 0
export const sortsDe = (p: Profil, sansR = false) => p.sorts.filter((s) => !sansR || s.touche !== 'R')
export const ult = (p: Profil) => p.sorts.find((s) => s.touche === 'R')!

/** Type de dégâts dominant, à partir des sorts qui en infligent et du type adaptatif. */
export function typeDegats(p: Profil): 'physique' | 'magique' | 'mixte' {
  let phy = 0
  let mag = 0
  for (const s of p.sorts) {
    if (s.degats === 'physique') phy++
    else if (s.degats === 'magique') mag++
    else if (s.degats === 'mixte') (phy += 0.5), (mag += 0.5)
  }
  if (p.adaptatif === 'physique') phy += 1.5
  if (p.adaptatif === 'magique') mag += 1.5
  if (Math.abs(phy - mag) <= 0.5 && phy > 0 && mag > 0) return 'mixte'
  return phy >= mag ? 'physique' : 'magique'
}

export const pvNiveau = (p: Profil, n: number) => Math.round(p.stats.pv + p.stats.pvNiv * (n - 1) * (0.7025 + 0.0175 * (n - 1)))
export const armureNiveau = (p: Profil, n: number) => Math.round(p.stats.armure + p.stats.armureNiv * (n - 1) * (0.7025 + 0.0175 * (n - 1)))
export const rmNiveau = (p: Profil, n: number) => Math.round(p.stats.rm + p.stats.rmNiv * (n - 1) * (0.7025 + 0.0175 * (n - 1)))
