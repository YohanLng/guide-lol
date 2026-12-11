import { useId, useState, type ReactNode } from 'react'
import { imageInvocateur, imageObjet } from '../data/icones'
import type { CategorieObjet } from '../data'
import { Sparkles, Footprints, Wand2, Swords, Shield, Crosshair, HeartHandshake, Puzzle, Flag, Skull } from 'lucide-react'

/** Blason original de champion (pas d'image Riot) : losange facetté à la couleur d'accent, initiale au centre. */
export function Blason({ nom, couleur, taille = 72 }: { nom: string; couleur: string; taille?: number }) {
  const id = 'g' + useId().replace(/:/g, '')
  return (
    <svg width={taille} height={taille} viewBox="0 0 100 100" role="img" aria-label={`Blason de ${nom}`} style={{ flexShrink: 0 }}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={couleur} stopOpacity="0.95" />
          <stop offset="1" stopColor={couleur} stopOpacity="0.35" />
        </linearGradient>
      </defs>
      <polygon points="50,3 95,50 50,97 5,50" fill="#0e1320" stroke={couleur} strokeOpacity=".7" strokeWidth="2" />
      <polygon points="50,14 84,50 50,86 16,50" fill={`url(#${id})`} />
      <polygon points="50,14 84,50 50,50" fill="#fff" opacity=".12" />
      <polygon points="16,50 50,86 50,50" fill="#000" opacity=".18" />
      <text x="50" y="61" textAnchor="middle" fontSize="32" fontWeight="800" fill="#fff" fontFamily="var(--police-titre)">
        {nom[0]}
      </text>
    </svg>
  )
}

const icones: Record<CategorieObjet, typeof Wand2> = {
  Départ: Flag,
  Bottes: Footprints,
  Mage: Wand2,
  Assassin: Skull,
  Combattant: Swords,
  Tank: Shield,
  Tireur: Crosshair,
  Support: HeartHandshake,
  Composant: Puzzle,
}
export const couleursCategorie: Record<CategorieObjet, string> = {
  Départ: '#9aa4b8',
  Bottes: '#c9a66b',
  Mage: '#8b7cf6',
  Assassin: '#e0566b',
  Combattant: '#f08a4b',
  Tank: '#5fa8d3',
  Tireur: '#e6c34a',
  Support: '#5fd08a',
  Composant: '#7d8597',
}

/** Icône d'objet générée (catégorie) : repli si l'image officielle ne charge pas. */
function IconeObjetGeneree({ nom, categorie, taille = 48 }: { nom: string; categorie: CategorieObjet; taille?: number }) {
  const Icone = icones[categorie] ?? Sparkles
  const c = couleursCategorie[categorie] ?? '#999'
  return (
    <span
      aria-hidden
      style={{
        width: taille, height: taille, borderRadius: taille * 0.28, flexShrink: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        background: `linear-gradient(145deg, ${c}55, ${c}14)`, border: `1px solid ${c}80`, color: c, position: 'relative',
      }}
      title={nom}
    >
      <Icone size={taille * 0.48} strokeWidth={1.8} />
    </span>
  )
}

/**
 * Image officielle du jeu (Data Dragon) dans un cadre doré, dimensions réservées, chargement différé
 * et repli (initiale ou contenu fourni) si l'image ne charge pas.
 */
export function ImageJeu({ url, nom, taille = 40, forme = 'carre', className = '', titre, repli, prioritaire = false }: {
  url?: string; nom: string; taille?: number; forme?: 'carre' | 'rond'; className?: string; titre?: string; repli?: ReactNode; prioritaire?: boolean
}) {
  const [echec, setEchec] = useState<string | null>(null)
  if (!url || echec === url) {
    if (repli) return <>{repli}</>
    return (
      <span className={`image-jeu repli ${forme} ${className}`} style={{ width: taille, height: taille, fontSize: taille * 0.42 }} title={titre ?? nom} aria-hidden>
        {nom[0]}
      </span>
    )
  }
  return (
    <span className={`image-jeu ${forme} ${className}`} style={{ width: taille, height: taille }} title={titre ?? nom}>
      <img src={url} alt={nom} width={taille} height={taille} loading={prioritaire ? 'eager' : 'lazy'} decoding="async" draggable={false} onError={() => setEchec(url)} />
    </span>
  )
}

/** Objet : image officielle Riot, repli sur l'icône de catégorie. */
export function IconeObjet({ nom, categorie, riot, taille = 48, prioritaire }: { nom: string; categorie: CategorieObjet; riot?: string; taille?: number; prioritaire?: boolean }) {
  const repli = <IconeObjetGeneree nom={nom} categorie={categorie} taille={taille} />
  if (!riot) return repli
  return <ImageJeu url={imageObjet(riot)} nom={nom} taille={taille} repli={repli} className="objet" prioritaire={prioritaire} />
}

/** Sort de champion : image officielle avec la touche (P, A, Z, E, R) toujours visible en pastille. */
export function IconeSort({ url, nom, touche, taille = 52 }: { url?: string; nom: string; touche: string; taille?: number }) {
  return (
    <span className="icone-sort" style={{ width: taille, height: taille }} data-touche={touche}>
      <ImageJeu url={url} nom={nom} taille={taille} titre={`${touche} · ${nom}`} repli={<span className="touche" style={{ width: taille, height: taille }}>{touche}</span>} />
      <span className="pastille-touche" aria-label={`Touche ${touche}`}>{touche}</span>
    </span>
  )
}

/** Sort d'invocateur : image officielle, repli sur l'initiale. */
export function IconeInvocateur({ nom, taille = 40 }: { nom: string; taille?: number }) {
  return <ImageJeu url={imageInvocateur(nom)} nom={nom} taille={taille} className="invocateur" />
}

export function Logo() {
  return (
    <svg className="logo-marque" viewBox="0 0 40 40" aria-hidden>
      <defs>
        <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f0d595" />
          <stop offset="1" stopColor="#4fd1c5" />
        </linearGradient>
      </defs>
      <polygon points="20,2 38,20 20,38 2,20" fill="none" stroke="url(#lg)" strokeWidth="2.5" />
      <path d="M9 31 L31 9" stroke="url(#lg)" strokeWidth="3" strokeLinecap="round" />
      <circle cx="20" cy="20" r="4" fill="#f0d595" />
    </svg>
  )
}

/**
 * Portrait officiel Riot (Data Dragon). Dimensions réservées avant chargement, chargement différé hors écran,
 * et repli sur le blason si l'image ne charge pas (hors ligne, version retirée…).
 */
export function Portrait({ riot, nom, url, taille = 64, couleur = '#d8b46a', prioritaire = false, className = '' }: {
  riot: string; nom: string; url: string; taille?: number; couleur?: string; prioritaire?: boolean; className?: string
}) {
  const [echec, setEchec] = useState<string | null>(null)
  if (echec === riot) return <span className={'portrait portrait-repli ' + className} style={{ width: taille, height: taille }}><Blason nom={nom} couleur={couleur} taille={taille} /></span>
  return (
    <span className={'portrait ' + className} style={{ width: taille, height: taille, ['--accent-portrait' as string]: couleur }}>
      <img
        src={url}
        alt=""
        width={taille}
        height={taille}
        loading={prioritaire ? 'eager' : 'lazy'}
        decoding="async"
        draggable={false}
        onError={() => setEchec(riot)}
      />
    </span>
  )
}
