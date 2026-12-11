import brut from './carte3d.json'
import { zones } from './carte'
import type { ZoneCarte } from './types'

// Éléments de la carte 3D (tours, camps, monstres, brousses…). Positions et ids : carte3d.json,
// généré par blender/generer_elements.py et lu aussi par le script Blender.
// Chaque élément est rattaché à une zone de src/data/carte.ts, dont il reprend la fiche.

export interface ElementCarte {
  id: string
  zone: string
  kind: string
  nom: string
  equipe?: 'bleue' | 'rouge'
  pos: [number, number]
}

export const elementsCarte = brut.elements as ElementCarte[]

// Texte propre à chaque type d'élément. Les durées sont indicatives (patch 26.24) : vérifie-les en jeu.
const detailsParType: Record<string, { type: ZoneCarte['type']; detail: string }> = {
  'tour-ext': { type: 'Structure', detail: 'Première tour de la voie, la plus exposée. Tant qu’elle tient, ta vague peut s’appuyer dessus ; une fois tombée, la voie devient plus dangereuse.' },
  'tour-int': { type: 'Structure', detail: 'Deuxième tour de la voie, plus près de la base. Quand elle tombe, la jungle de ce côté s’ouvre à l’adversaire.' },
  'tour-inhib': { type: 'Structure', detail: 'Dernière tour de la voie : elle protège l’inhibiteur, qu’on ne peut pas attaquer tant qu’elle est debout.' },
  'tour-nexus': { type: 'Structure', detail: 'Une des deux tours qui gardent le nexus. Il faut abattre les deux pour pouvoir attaquer le nexus.' },
  inhibiteur: { type: 'Structure', detail: 'Détruit, il envoie des super-sbires adverses dans cette voie jusqu’à sa réapparition, quelques minutes plus tard.' },
  nexus: { type: 'Structure', detail: 'Le cœur de la base : le détruire fait gagner la partie.' },
  fontaine: { type: 'Base', detail: 'Point de réapparition : tu y es soigné, ton mana revient et tu peux acheter à la boutique voisine.' },
  'buff-bleu': { type: 'Jungle', detail: 'Golem qui donne le buff bleu (récupération de mana et réduction des délais de récupération).' },
  'buff-rouge': { type: 'Jungle', detail: 'Monstre de ronces qui donne le buff rouge (dégâts sur la durée et ralentissement sur tes attaques).' },
  gromp: { type: 'Jungle', detail: 'Grosse grenouille solitaire près du buff bleu. Camp du jungler en début de partie.' },
  loups: { type: 'Jungle', detail: 'Meute de trois loups entre le buff bleu et le mid. Camp proche de ta voie : en milieu de partie, tu peux le prendre si ton jungler est d’accord.' },
  raptors: { type: 'Jungle', detail: 'Un grand raptor et cinq petits, juste à côté du mid. C’est le camp que les mids prennent le plus souvent, avec l’accord du jungler.' },
  krugs: { type: 'Jungle', detail: 'Deux krugs de pierre près du buff rouge. Longs à tuer : laisse-les à ton jungler.' },
  carapateur: { type: 'Rivière', detail: 'Crabe neutre de la rivière. Le tuer donne de la vision et un bonus de vitesse près de l’endroit où il meurt.' },
  brousse: { type: 'Jungle', detail: 'Les hautes herbes cachent les champions qui s’y trouvent : un adversaire peut t’y attendre. Une balise (ward) permet d’y voir.' },
  baron: { type: 'Objectif', detail: 'Le Baron Nashor, dans sa fosse au-dessus de la rivière du haut.' },
  dragon: { type: 'Objectif', detail: 'Le dragon élémentaire, dans sa fosse sous la rivière du bas.' },
  larves: { type: 'Objectif', detail: 'Les larves du Néant apparaissent dans la fosse du haut, avant le Baron.' },
  heraut: { type: 'Objectif', detail: 'Le Héraut de la Faille occupe la fosse du haut après les larves.' },
}

export interface FicheCarte {
  id: string
  nom: string
  type: ZoneCarte['type']
  equipe?: 'bleue' | 'rouge'
  detail?: string
  zone: ZoneCarte
  element?: ElementCarte
}

/** Fiche d'un id de la carte : une zone (ex. « tours ») ou un élément précis (ex. « tour-bleue-mid-ext »). */
export function ficheCarte(id: string | undefined): FicheCarte | undefined {
  if (!id) return undefined
  const z = zones.find((x) => x.id === id)
  if (z) return { id, nom: z.nom, type: z.type, zone: z }
  const e = elementsCarte.find((x) => x.id === id)
  const zp = e && zones.find((x) => x.id === e.zone)
  if (!e || !zp) return undefined
  const d = detailsParType[e.kind]
  return { id, nom: e.nom, type: d?.type ?? zp.type, equipe: e.equipe, detail: d?.detail, zone: zp, element: e }
}

export const typesElementsConnus = Object.keys(detailsParType)
