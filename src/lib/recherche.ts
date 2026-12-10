import { normaliser } from './texte'

export interface Resultat {
  type: 'Champion' | 'Guide' | 'Matchup' | 'Terme' | 'Objet' | 'Rune' | 'Sort' | 'Zone' | 'Étape' | 'Scénario'
  titre: string
  sousTitre: string
  lien: string
  texte: string // texte indexé (normalisé)
  titreNorm: string
}

export function creerEntree(
  type: Resultat['type'],
  titre: string,
  sousTitre: string,
  lien: string,
  corps: string[],
): Resultat {
  return { type, titre, sousTitre, lien, titreNorm: normaliser(titre), texte: normaliser([titre, sousTitre, ...corps].join(' ')) }
}

/** Recherche plein texte : tous les mots doivent apparaître ; le titre pèse plus lourd. */
export function chercher(index: Resultat[], requete: string, max = 40): Resultat[] {
  const mots = normaliser(requete).split(' ').filter(Boolean)
  if (mots.length === 0) return []
  const scores: { r: Resultat; s: number }[] = []
  for (const r of index) {
    if (!mots.every((m) => r.texte.includes(m))) continue
    let s = 0
    for (const m of mots) {
      if (r.titreNorm === m) s += 100
      else if (r.titreNorm.startsWith(m)) s += 40
      else if (r.titreNorm.includes(m)) s += 20
      else s += 1
    }
    if (r.type === 'Champion') s += 5
    if (mots.length > 1 && r.titreNorm === mots.join(' ')) s += 200 // titre exact sur plusieurs mots (« gwen jungle »)
    scores.push({ r, s })
  }
  return scores.sort((a, b) => b.s - a.s).slice(0, max).map((x) => x.r)
}
