import type { RoleId } from './types'

export interface DefinitionRole {
  id: RoleId
  nom: string // libellé de catégorie
  court: string // libellé compact (sélecteur, étiquettes)
  description: string
  /** Repères valables pour tout champion du rôle (affichés comme tels, jamais comme conseils du champion). */
  reperes: string[]
  /** Ce qu'une fiche de matchup doit regarder dans ce rôle. */
  angleMatchup: string
}

export const ROLES: DefinitionRole[] = [
  {
    id: 'top',
    nom: 'Top-lane',
    court: 'Top',
    description: 'La voie du haut : un duel long et isolé, loin de l’aide de l’équipe.',
    reperes: [
      'Le duel dure longtemps : chaque échange perdu se paie en vie et en or pendant plusieurs minutes.',
      'Garde un œil sur la jungle adverse avant de pousser loin : la voie est longue et difficile à fuir.',
      'Si tu as Téléportation, garde-la pour revenir en voie ou rejoindre un combat important.',
    ],
    angleMatchup: 'Duel en voie : quel sort attendre avant d’échanger, quel niveau change le duel, comment gérer la vague.',
  },
  {
    id: 'jungle',
    nom: 'Jungle',
    court: 'Jungle',
    description: 'Entre les voies : camps de monstres, attaques surprises et objectifs neutres.',
    reperes: [
      'Ton premier tour de jungle fixe ton rythme : apprends un ordre de camps et répète-le.',
      'Avant d’attaquer une voie, regarde si ses vagues et ses PV permettent vraiment de tuer.',
      'Les objectifs neutres (dragons, Baron) se préparent : vision et voies poussées d’abord.',
    ],
    angleMatchup: 'Duel entre junglers : premier tour, risque d’invasion, escarmouches et contestation des objectifs.',
  },
  {
    id: 'mid',
    nom: 'Mid-lane',
    court: 'Mid',
    description: 'La voie centrale : courte, au cœur de la carte, d’où l’on aide les autres voies.',
    reperes: [
      'La voie est courte : pousse ta vague avant de bouger pour ne pas perdre d’or ni de tour.',
      'Surveille les deux côtés de la rivière : les attaques surprises arrivent des deux flancs.',
      'Une vague poussée te donne une fenêtre pour aider ta jungle ou une autre voie.',
    ],
    angleMatchup: 'Duel en voie : quel sort attendre avant d’échanger, quel niveau change le duel, comment gérer la vague.',
  },
  {
    id: 'bot',
    nom: 'Bot-lane',
    court: 'Bot',
    description: 'Le carry de la voie du bas, en duo avec un support : il farme pour porter la fin de partie.',
    reperes: [
      'Ton or vient surtout des sbires : rater moins de coups de grâce compte plus que tuer.',
      'Le duo adverse compte double : regarde le carry et le support avant d’échanger.',
      'Reste derrière ta ligne en combat : vivant, tu fais des dégâts ; mort, tu n’en fais plus.',
    ],
    angleMatchup: 'Voie à deux contre deux : le carry adverse, le support adverse, et ce que le duo change au duel.',
  },
  {
    id: 'support',
    nom: 'Support',
    court: 'Support',
    description: 'Le partenaire du carry bot : protection, contrôle, vision et pression.',
    reperes: [
      'Tu ne prends pas les sbires : ton travail est de protéger, de gêner et de voir.',
      'Pose et détruis des balises : la vision de la rivière sauve des vies et prépare les dragons.',
      'Bouge quand ta voie le permet, pas quand ton carry est seul face à deux adversaires.',
    ],
    angleMatchup: 'Voie à deux contre deux : le support adverse, le carry adverse, et ce que le duo change au duel.',
  },
]

export const roleParId = Object.fromEntries(ROLES.map((r) => [r.id, r])) as Record<RoleId, DefinitionRole>
export const estRole = (x: string | undefined): x is RoleId => !!x && x in roleParId
export const NIVEAUX = { principal: 'Rôle principal', secondaire: 'Rôle secondaire', niche: 'Choix de niche' } as const
