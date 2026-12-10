// Types partagés de toutes les données du guide.
// Les fichiers de données (src/data/*.ts) exportent des tableaux typés avec ces interfaces.
// Règle : textes en français, tutoiement, phrases courtes, aucun lien externe obligatoire.

/** Patch de référence affiché sur le site. */
export const PATCH = '26.24'

export type Difficulte = 1 | 2 | 3 // 1 = facile, 3 = difficile

export interface Sort {
  touche: 'P' | 'A' | 'Z' | 'E' | 'R' // clavier AZERTY : A, Z, E, R (P = passif)
  nom: string
  resume: string // ce que fait le sort, 1-2 phrases
  conseil: string // comment bien l'utiliser, 1-2 phrases
}

export interface Combo {
  nom: string
  touches: string // ex. "E > A > Z > R"
  quand: string // situation d'usage
  difficulte: Difficulte
}

export interface Build {
  nom: string // ex. "Standard", "Contre équipe tanky"
  quand: string
  objetsDepart: string[] // ids d'objets (voir items.ts)
  objetsCoeur: string[] // ids d'objets, ordre d'achat
  bottes: string // id d'objet
  situationnels: string[] // ids d'objets
}

export interface Runes {
  nom: string
  principale: string // arbre, ex. "Domination"
  cle: string // rune clé, ex. "Électrocution"
  lignes: string[] // les 3 autres runes de l'arbre principal
  secondaire: string // arbre secondaire
  lignesSecondaires: string[] // 2 runes
  fragments: string[] // 3 fragments
  pourquoi: string
}

export interface Matchup {
  adversaire: string // nom du champion adverse, ex. "Zed"
  difficulte: Difficulte
  resume: string // l'idée clé en une phrase
  niveaux1a5: string // plan des premiers niveaux
  dangers: string[] // sorts/fenêtres à respecter
  fenetres: string[] // quand engager
  objets?: string // ajustement d'objets éventuel
}

export interface PhaseDeJeu {
  phase: 'Début de partie' | 'Milieu de partie' | 'Fin de partie'
  objectif: string
  conseils: string[]
}

export interface Champion {
  id: string // slug url : "fizz", "yone", "ahri"
  nom: string
  titre: string // ex. "L'escroc des mers"
  role: string // ex. "Assassin AP"
  couleur: string // hex, couleur d'accent de la fiche
  difficulte: Difficulte
  pitch: string // pourquoi le jouer, 2 phrases
  forces: string[]
  faiblesses: string[]
  sorts: Sort[]
  ordreCompetences: string // ex. "R > A > E > Z, Z au niveau 1"
  sortsInvocateur: string[] // ex. ["Embrasement", "Saut éclair"]
  runes: Runes[]
  builds: Build[]
  combos: Combo[]
  phases: PhaseDeJeu[]
  matchups: Matchup[]
  erreursFrequentes: string[]
  exercices: string[] // mini-exercices propres au champion
}

export interface TermeDictionnaire {
  id: string // slug
  terme: string
  categorie: 'Farm et vagues' | 'Carte et objectifs' | 'Combat' | 'Statistiques' | 'Macro' | 'Communication' | 'Général'
  definition: string // 1-3 phrases simples
  exemple?: string
  voirAussi?: string[] // ids d'autres termes
}

export type CategorieObjet = 'Départ' | 'Bottes' | 'Mage' | 'Assassin' | 'Combattant' | 'Tank' | 'Tireur' | 'Support' | 'Composant'

export interface Objet {
  id: string // slug, ex. "ombre-ardente"
  nom: string
  categorie: CategorieObjet
  cout: number // coût total indicatif en or
  stats: string[] // ex. ["+90 puissance", "+15 % vitesse"] (indicatif)
  effet: string // passif/actif résumé
  pourQui: string // quels champions / quel style
  quandAcheter: string
  champions?: string[] // ids parmi fizz, yone, ahri si pertinent
}

export interface ZoneCarte {
  id: string // doit correspondre à un id de zone du SVG (voir src/data/carte.ts)
  nom: string
  type: 'Voie' | 'Jungle' | 'Objectif' | 'Base' | 'Rivière' | 'Structure'
  description: string
  conseilMid: string // ce que ça change pour un joueur mid
  apparition?: string // timing d'apparition / réapparition indicatif
}

export interface Exercice {
  id: string
  titre: string
  duree: string // ex. "10 min" ou "2 parties"
  consigne: string
  reussite: string // critère mesurable
}

export interface EtapeProgression {
  id: string
  niveau: 'Bases' | 'Intermédiaire' | 'Avancé'
  titre: string
  objectif: string
  lecon: string[] // paragraphes courts
  exercices: Exercice[]
  termes?: string[] // ids du dictionnaire
}

export interface ScenarioMacro {
  id: string
  titre: string
  situation: string
  question: string
  options: { texte: string; correct: boolean; explication: string }[]
  aRetenir: string
}

export interface Rune {
  id: string // slug
  nom: string // nom FR
  arbre: 'Précision' | 'Domination' | 'Sorcellerie' | 'Volonté' | 'Inspiration'
  rang: 'Clé de voûte' | 'Ligne 1' | 'Ligne 2' | 'Ligne 3'
  effet: string // résumé simple, sans chiffres précis
  pourQui: string
  champions?: string[] // ids parmi fizz, yone, ahri si utilisée dans leurs guides
}

export interface SortInvocateur {
  id: string
  nom: string
  effet: string
  quand: string // quand le prendre, du point de vue d'un mid
  conseil: string
  recharge?: string // indicatif
}
