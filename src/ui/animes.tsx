// Briques animées partagées (accueil, guides) : bouton magnétique et section qui apparaît au défilement.
import { useRef, type ReactNode } from 'react'
import { useAimant, useApparition } from './effets'

/** Lien ou bouton avec effet magnétique : la zone cliquable reste fixe, seul le contenu bouge. */
export function BoutonAimant({ href, onClick, principal, children, ...aria }: {
  href?: string
  onClick?: () => void
  principal?: boolean
  children: ReactNode
  'aria-pressed'?: boolean
  'aria-controls'?: string
}) {
  const ref = useRef<HTMLAnchorElement & HTMLButtonElement>(null)
  useAimant(ref)
  const classe = 'aimant' + (principal ? ' principal' : '')
  const contenu = <span className="aimant-contenu">{children}</span>
  if (href) return <a ref={ref} href={href} className={classe} {...aria}>{contenu}</a>
  return <button ref={ref} type="button" className={classe} onClick={onClick} {...aria}>{contenu}</button>
}

/** Section qui apparaît en douceur à son entrée à l'écran ; ses cartes arrivent l'une après l'autre. Jouée une seule fois. */
export function Apparition({ children, className = '', ...reste }: { children: ReactNode; className?: string; id?: string; 'aria-label'?: string }) {
  const ref = useRef<HTMLElement>(null)
  useApparition(ref)
  return <section ref={ref} className={('apparition ' + className).trim()} {...reste}>{children}</section>
}
