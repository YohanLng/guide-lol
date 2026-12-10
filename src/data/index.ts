import type { Champion } from './types'
import { fizz } from './champions/fizz'
import { yone } from './champions/yone'
import { ahri } from './champions/ahri'
export { objets } from './objets'
export { dictionnaire } from './dictionnaire'
export { progression } from './progression'
export { scenarios } from './macro'
export { zones } from './carte'
export * from './types'

export const champions: Champion[] = [fizz, yone, ahri]

/** Couverture par section : affichée sur le site pour être transparent sur ce qui est partiel. */
export const couverture: Record<string, { statut: 'complet' | 'partiel'; note: string }> = {
  guides: { statut: 'partiel', note: '3 champions (Fizz, Yone, Ahri). Les autres mids viendront ensuite.' },
  dictionnaire: { statut: 'partiel', note: 'Dictionnaire de départ : les termes essentiels du mid.' },
  catalogue: { statut: 'partiel', note: 'Objets utiles au mid uniquement. Valeurs indicatives, à vérifier en jeu.' },
  carte: { statut: 'complet', note: 'Zones principales de la Faille de l’invocateur.' },
  progression: { statut: 'partiel', note: 'Premières étapes du parcours et premiers scénarios de macro.' },
}
