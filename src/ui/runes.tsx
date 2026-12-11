import { arbresRunes, imageArbre, imageFragment, imagePerk } from '../data/icones'
import type { Runes } from '../data'
import { ImageJeu } from './visuels'

export const couleurArbre: Record<string, string> = {
  Précision: '#e6c34a',
  Domination: '#e0566b',
  Sorcellerie: '#8b7cf6',
  Volonté: '#5fd08a',
  Inspiration: '#4fd1c5',
}
const norm = (s: string) => s.replace(/[’']/g, "'").replace(/ /g, ' ').trim().toLowerCase()

/** Rangée de runes : toutes les options de la ligne, celle choisie allumée, les autres éteintes (comme dans le client). */
function Rangee({ runes, choisies, cle, taille }: { runes: { nom: string; icone: string }[]; choisies: Set<string>; cle?: boolean; taille: number }) {
  return (
    <div className="rangee-runes">
      {runes.map((r) => {
        const on = choisies.has(norm(r.nom))
        return (
          <span key={r.nom} className={`rune-pion${cle ? ' cle' : ''}${on ? ' choisie' : ' eteinte'}`} data-rune={r.nom} data-choisie={on || undefined}>
            <ImageJeu url={imagePerk(r.icone)} nom={r.nom} taille={taille} forme="rond" />
          </span>
        )
      })}
    </div>
  )
}

/** Page de runes affichée comme dans le client : arbre principal, arbre secondaire, fragments. */
export function PageRunes({ r }: { r: Runes }) {
  const p = arbresRunes.find((a) => norm(a.nom) === norm(r.principale))
  const s = arbresRunes.find((a) => norm(a.nom) === norm(r.secondaire))
  const choix = new Set([r.cle, ...r.lignes, ...r.lignesSecondaires].map(norm))
  return (
    <div data-testid="page-runes">
      <div className="page-runes">
        {p && (
          <div className="arbre-runes" style={{ ['--arbre' as string]: couleurArbre[p.nom] ?? 'var(--laiton)' }}>
            <header>{imageArbre(p.nom) && <img src={imageArbre(p.nom)} alt="" width={24} height={24} />}{p.nom}</header>
            <Rangee runes={p.lignes[0]} choisies={choix} cle taille={50} />
            {p.lignes.slice(1).map((l, i) => <Rangee key={i} runes={l} choisies={choix} taille={32} />)}
          </div>
        )}
        {s && (
          <div className="arbre-runes" style={{ ['--arbre' as string]: couleurArbre[s.nom] ?? 'var(--laiton)' }}>
            <header>{imageArbre(s.nom) && <img src={imageArbre(s.nom)} alt="" width={24} height={24} />}{s.nom}</header>
            {s.lignes.slice(1).map((l, i) => <Rangee key={i} runes={l} choisies={choix} taille={30} />)}
          </div>
        )}
      </div>
      <div className="fragments-runes">
        <span className="tres-discret">Fragments</span>
        {r.fragments.map((f, i) => <ImageJeu key={i} url={imageFragment(f)} nom={f} taille={28} forme="rond" />)}
      </div>
      <p className="legende-runes" style={{ marginTop: 10 }}>
        <span><b>{r.cle}</b></span>
        {[...r.lignes, ...r.lignesSecondaires].map((l) => <span key={l}>{l}</span>)}
        <span className="tres-discret">{r.fragments.join(' · ')}</span>
      </p>
    </div>
  )
}
