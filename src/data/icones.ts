// Icônes officielles Riot (Data Dragon) : sorts, objets, runes, fragments, sorts d'invocateur.
// Les fichiers listés viennent de generes/icones.json (scripts/maj-champions.mjs).
import icones from './generes/icones.json'
import roster from './generes/roster.json'

const V = roster.meta.version
const DD = 'https://ddragon.leagueoflegends.com/cdn'
export const arbresRunes = icones.arbres
const norm = (s: string) => s.replace(/[’']/g, "'").replace(/ /g, ' ').trim().toLowerCase()
const runeParNom = new Map<string, { icone: string; arbre: string; ligne: number }>()
for (const a of icones.arbres) a.lignes.forEach((l, i) => l.forEach((r) => runeParNom.set(norm(r.nom), { icone: r.icone, arbre: a.nom, ligne: i })))
const arbreParNom = new Map(icones.arbres.map((a) => [norm(a.nom), a.icone]))
const fragParNom = new Map(Object.entries(icones.fragments).map(([k, v]) => [norm(k), v]))
const invParNom = new Map(Object.entries(icones.invocateurs).map(([k, v]) => [norm(k), v]))

export const imageObjet = (riotId: string | number) => `${DD}/${V}/img/item/${riotId}.png`
export const imageSort = (fichier: string) => `${DD}/${V}/img/spell/${fichier}`
export const imagePassif = (fichier: string) => `${DD}/${V}/img/passive/${fichier}`
const perk = (chemin?: string) => (chemin ? `${DD}/img/${chemin}` : undefined)
export const imageRune = (nom: string) => perk(runeParNom.get(norm(nom))?.icone)
export const infoRune = (nom: string) => runeParNom.get(norm(nom))
export const imageArbre = (nom: string) => perk(arbreParNom.get(norm(nom)))
export const imageFragment = (nom: string) => perk(fragParNom.get(norm(nom)))
export const imageInvocateur = (nom: string) => {
  const f = invParNom.get(norm(nom))
  return f ? imageSort(f) : undefined
}
export const imagePerk = perk
