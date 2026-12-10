import { Star, Info, Check } from 'lucide-react'
import type { ReactNode } from 'react'
import { couverture, type Difficulte as D } from '../data'
import { useFavoris } from '../lib/stockage'
import { Losange, Separateur } from './ornements'

export function BoutonFavori({ cle, libelle }: { cle: string; libelle: string }) {
  const { estFavori, basculer } = useFavoris()
  const actif = estFavori(cle)
  return (
    <button
      type="button"
      className={'fav' + (actif ? ' actif' : '')}
      aria-pressed={actif}
      aria-label={(actif ? 'Retirer des favoris : ' : 'Ajouter aux favoris : ') + libelle}
      title={actif ? 'Retirer des favoris' : 'Ajouter aux favoris'}
      data-fav={cle}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        basculer(cle)
      }}
    >
      <Star size={17} />
    </button>
  )
}

export function Difficulte({ niveau, libelle = true }: { niveau: D; libelle?: boolean }) {
  const mots = ['', 'Facile', 'Moyen', 'Difficile']
  return (
    <span className="ligne" style={{ gap: 6 }} title={`Difficulté : ${mots[niveau]}`}>
      <span className="difficulte" aria-hidden>
        {[1, 2, 3].map((i) => (
          <i key={i} className={i <= niveau ? 'on' : ''} />
        ))}
      </span>
      {libelle && <span className="tres-discret">{mots[niveau]}</span>}
    </span>
  )
}

export function BandeauCouverture({ section }: { section: keyof typeof couverture }) {
  const c = couverture[section]
  if (!c || c.statut === 'complet') return null
  return (
    <div className="bandeau-partiel" role="note">
      <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
      <span>
        <strong>Couverture partielle (V1).</strong> {c.note}
      </span>
    </div>
  )
}

export function Fil({ elements }: { elements: [string, string?][] }) {
  return (
    <nav className="fil" aria-label="Fil d'Ariane">
      {elements.map(([nom, href], i) => (
        <span key={i} className="ligne" style={{ gap: 6 }}>
          {href ? <a href={href}>{nom}</a> : <span aria-current="page">{nom}</span>}
          {i < elements.length - 1 && <span aria-hidden>›</span>}
        </span>
      ))}
    </nav>
  )
}

export function Case({ cochee, onClick, libelle }: { cochee: boolean; onClick: () => void; libelle: string }) {
  return (
    <button type="button" className={'case' + (cochee ? ' cochee' : '')} aria-pressed={cochee} aria-label={libelle} title={libelle} onClick={onClick}>
      <Check size={16} strokeWidth={3} />
    </button>
  )
}

export function EnTeteSection({ surtitre, titre, children, actions }: { surtitre: string; titre: string; children?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="entete-section">
      <div className="surtitre"><Losange /> {surtitre}</div>
      <div className="ligne" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <h1 style={{ marginBottom: 8 }}>{titre}</h1>
        {actions}
      </div>
      {children && <p className="discret" style={{ maxWidth: 720, fontSize: '1.05rem' }}>{children}</p>}
      <Separateur className="gauche" />
    </header>
  )
}
