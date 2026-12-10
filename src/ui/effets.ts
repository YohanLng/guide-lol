// Petits effets d'interface, sans dépendance : aimant, halo, inclinaison, apparition au défilement.
// Les effets qui suivent le pointeur ne s'activent qu'avec un pointeur précis capable de survol,
// et aucun ne s'active si l'utilisateur demande moins de mouvement.
import { useEffect, useLayoutEffect, type RefObject } from 'react'

const REQ_POINTEUR = '(hover: hover) and (pointer: fine)'
const REQ_CALME = '(prefers-reduced-motion: reduce)'

function correspond(req: string): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(req).matches
}
export const mouvementReduit = () => correspond(REQ_CALME)
export const pointeurFin = () => correspond(REQ_POINTEUR) && !mouvementReduit()

/**
 * Branche un suivi du pointeur sur un élément : `bouger(x, y, rect)` reçoit la position relative (0 à 1),
 * appelé au plus une fois par image ; `sortir()` à la sortie. Le rectangle est mesuré à l'entrée
 * puis gardé en cache (invalidé au défilement et au redimensionnement) : pas de mesure à chaque mouvement.
 */
function suivrePointeur(
  el: HTMLElement,
  bouger: (x: number, y: number) => void,
  sortir: () => void,
): () => void {
  let rect: DOMRect | null = null
  let image = 0
  let dernier: PointerEvent | null = null
  const invalider = () => { rect = null }
  const trame = () => {
    image = 0
    if (!dernier) return
    rect ??= el.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return
    const x = Math.min(1, Math.max(0, (dernier.clientX - rect.left) / rect.width))
    const y = Math.min(1, Math.max(0, (dernier.clientY - rect.top) / rect.height))
    bouger(x, y)
  }
  const mouvement = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return
    dernier = e
    if (!image) image = requestAnimationFrame(trame)
  }
  const entree = (e: PointerEvent) => { rect = null; mouvement(e) }
  const sortie = () => {
    dernier = null
    if (image) cancelAnimationFrame(image)
    image = 0
    sortir()
  }
  el.addEventListener('pointerenter', entree)
  el.addEventListener('pointermove', mouvement)
  el.addEventListener('pointerleave', sortie)
  window.addEventListener('scroll', invalider, { passive: true })
  window.addEventListener('resize', invalider)
  return () => {
    sortie()
    el.removeEventListener('pointerenter', entree)
    el.removeEventListener('pointermove', mouvement)
    el.removeEventListener('pointerleave', sortie)
    window.removeEventListener('scroll', invalider)
    window.removeEventListener('resize', invalider)
  }
}

/** Bouton magnétique : la zone cliquable (l'élément) reste fixe, seul `.aimant-contenu` se déplace (6 px max). */
export function useAimant(ref: RefObject<HTMLElement | null>, force = 6) {
  useEffect(() => {
    const el = ref.current
    const contenu = el?.querySelector<HTMLElement>('.aimant-contenu')
    if (!el || !contenu || !pointeurFin()) return
    el.classList.add('aimant-actif')
    const fin = suivrePointeur(
      el,
      (x, y) => { contenu.style.transform = `translate3d(${((x - 0.5) * 2 * force).toFixed(2)}px, ${((y - 0.5) * 2 * force * 0.6).toFixed(2)}px, 0)` },
      () => { contenu.style.transform = '' },
    )
    return () => { fin(); el.classList.remove('aimant-actif') }
  }, [ref, force])
}

/** Halo qui suit le pointeur : écrit --halo-x / --halo-y sur l'élément et bascule la classe `halo-visible`. */
export function useHalo(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current
    if (!el || !pointeurFin()) return
    return suivrePointeur(
      el,
      (x, y) => {
        el.style.setProperty('--halo-x', (x * 100).toFixed(1) + '%')
        el.style.setProperty('--halo-y', (y * 100).toFixed(1) + '%')
        el.classList.add('halo-visible')
      },
      () => el.classList.remove('halo-visible'),
    )
  }, [ref])
}

/** Inclinaison légère (5° max) avec un reflet ; l'élément revient au repos à la sortie du pointeur. */
export function useInclinaison(ref: RefObject<HTMLElement | null>, angle = 5) {
  useEffect(() => {
    const el = ref.current
    if (!el || !pointeurFin()) return
    el.classList.add('inclinable')
    const fin = suivrePointeur(
      el,
      (x, y) => {
        el.classList.add('incline')
        el.style.setProperty('--rx', ((0.5 - y) * 2 * angle).toFixed(2) + 'deg')
        el.style.setProperty('--ry', ((x - 0.5) * 2 * angle).toFixed(2) + 'deg')
        el.style.setProperty('--reflet-x', (x * 100).toFixed(1) + '%')
        el.style.setProperty('--reflet-y', (y * 100).toFixed(1) + '%')
      },
      () => {
        el.classList.remove('incline')
        el.style.removeProperty('--rx')
        el.style.removeProperty('--ry')
      },
    )
    return () => { fin(); el.classList.remove('inclinable') }
  }, [ref, angle])
}

/**
 * Apparition au défilement, jouée une seule fois. Le contenu est visible par défaut : l'état caché
 * n'est posé (avant le premier rendu à l'écran) que si IntersectionObserver existe et que le mouvement
 * n'est pas réduit. Une sécurité rend tout visible si l'observateur ne s'est pas déclenché.
 */
export function useApparition(ref: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || mouvementReduit() || typeof IntersectionObserver === 'undefined') return
    el.dataset.apparition = 'attente'
    const montrer = () => { el.dataset.apparition = 'vu' }
    const obs = new IntersectionObserver(
      (entrees) => {
        if (entrees.some((e) => e.isIntersecting)) {
          montrer()
          obs.disconnect()
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    )
    obs.observe(el)
    return () => {
      obs.disconnect()
      montrer()
    }
  }, [ref])
}
