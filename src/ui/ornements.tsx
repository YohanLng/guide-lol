// Ornements dorés originaux (lignes fines, losanges, coins ouvragés). Purement décoratifs :
// cachés aux lecteurs d'écran (aria-hidden) et transparents aux clics (pointer-events: none en CSS).
import type { ReactNode } from 'react'

/** Petit losange facetté, à côté d'un surtitre ou au centre d'un séparateur. */
export function Losange({ taille = 9 }: { taille?: number }) {
  return (
    <svg className="orn orn-losange" width={taille} height={taille} viewBox="0 0 10 10" aria-hidden="true" focusable="false">
      <path d="M5 .6 9.4 5 5 9.4.6 5Z" fill="none" stroke="currentColor" strokeWidth="1" />
      <path d="M5 3 7 5 5 7 3 5Z" fill="currentColor" />
    </svg>
  )
}

/** Séparateur : deux filets qui s'effacent vers l'extérieur, un losange central flanqué de deux points. */
export function Separateur({ className = '' }: { className?: string }) {
  return (
    <div className={'orn orn-separateur ' + className} aria-hidden="true">
      <span className="orn-filet" />
      <svg width="46" height="12" viewBox="0 0 46 12" focusable="false">
        <path d="M2 6h9M35 6h9" stroke="currentColor" strokeWidth=".8" />
        <circle cx="14" cy="6" r="1.1" fill="currentColor" />
        <circle cx="32" cy="6" r="1.1" fill="currentColor" />
        <path d="M23 1.2 27.8 6 23 10.8 18.2 6Z" fill="none" stroke="currentColor" strokeWidth=".9" />
        <path d="M23 3.8 25.2 6 23 8.2 20.8 6Z" fill="currentColor" />
      </svg>
      <span className="orn-filet" />
    </div>
  )
}

/** Un coin ouvragé : équerre fine, cran intérieur et losange en pointe. Orienté par CSS. */
function Coin({ pos }: { pos: 'hg' | 'hd' | 'bg' | 'bd' }) {
  return (
    <svg className={'orn-coin orn-coin-' + pos} width="26" height="26" viewBox="0 0 26 26" focusable="false">
      <path d="M1 18V5.5L5.5 1H18" fill="none" stroke="currentColor" strokeWidth="1" />
      <path d="M5 13V7l2-2h6" fill="none" stroke="currentColor" strokeWidth=".7" opacity=".7" />
      <path d="M21.5 1 23 2.5 21.5 4 20 2.5Z M2.5 20 4 21.5 2.5 23 1 21.5Z" fill="currentColor" />
    </svg>
  )
}

/** Quatre coins ouvragés posés sur un panneau (le parent doit être positionné). */
export function Coins() {
  return (
    <span className="orn orn-coins" aria-hidden="true">
      <Coin pos="hg" /><Coin pos="hd" /><Coin pos="bg" /><Coin pos="bd" />
    </span>
  )
}

/** Titre de section avec un séparateur doré en dessous. */
export function TitreSection({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <div className="titre-section">
      <h2 id={id}>{children}</h2>
      <Separateur className="gauche" />
    </div>
  )
}
