import { chargerProfils, type Profils } from './profil'

export interface ObjetRiot { nom: string; cout: number; resume: string }

export interface Analyse {
  profils: Profils
  objets: Record<string, ObjetRiot>
  fiche: typeof import('./fiche')
  matchup: typeof import('./matchup')
}

let charge: Promise<Analyse> | null = null
/** Profils de kit, objets Riot et moteurs de calcul : chargés ensemble, seulement à l'ouverture d'une fiche. */
export function chargerAnalyse(): Promise<Analyse> {
  charge ??= Promise.all([
    chargerProfils(),
    import('../../data/generes/riot.json').then((m) => (m.default as unknown as { objets: Record<string, ObjetRiot> }).objets),
    import('./fiche'),
    import('./matchup'),
  ]).then(([profils, objets, fiche, matchup]) => ({ profils, objets, fiche, matchup }))
  charge.catch(() => { charge = null })
  return charge
}
