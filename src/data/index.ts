import type { Champion } from './types'
import { anciens } from './variantes'
export { objets } from './objets'
export { dictionnaire } from './dictionnaire'
export { progression } from './progression'
export { scenarios } from './macro'
export { zones } from './carte'
export { runes } from './runes'
export { sortsInvocateur } from './sorts-invocateur'
export * from './types'

/** Guides complets de la V1 (mid). Le catalogue de tous les champions est dans ./guides. */
export const champions: Champion[] = anciens

/** Couverture par section : affichée sur le site pour être transparent sur ce qui est partiel. */
export const couverture: Record<string, { statut: 'complet' | 'partiel'; note: string }> = {
  guides: { statut: 'partiel', note: 'Tous les champions ont une fiche de base ; guides détaillés pour Fizz, Yone, Ahri, Lux et Gwen. Chiffres exacts affichés dans la section.' },
  dictionnaire: { statut: 'partiel', note: 'Dictionnaire de départ : environ 150 termes essentiels du mid, d’autres viendront.' },
  catalogue: { statut: 'partiel', note: 'Objets utiles au mid (achats et défenses contre le mid adverse), pas tout le magasin. Coûts et statistiques indicatifs, à vérifier en jeu.' },
  carte: { statut: 'complet', note: 'Zones principales de la Faille de l’invocateur.' },
  progression: { statut: 'partiel', note: 'Seize étapes, vingt-quatre scénarios de macro et le carnet de parties. Le parcours s’allongera.' },
}
