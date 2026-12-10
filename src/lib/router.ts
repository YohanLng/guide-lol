import { useEffect, useState } from 'react'

/** Routage par hash (#/guides/fizz) : compatible avec tout hébergement statique et les liens directs. */
export function lireRoute(): string[] {
  const brut = window.location.hash.replace(/^#\/?/, '').split('?')[0]
  return brut.split('/').filter(Boolean).map(decodeURIComponent)
}

export function useRoute(): string[] {
  const [route, setRoute] = useState(lireRoute)
  useEffect(() => {
    const maj = () => {
      setRoute(lireRoute())
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', maj)
    return () => window.removeEventListener('hashchange', maj)
  }, [])
  return route
}

export const lien = (...parts: string[]) => '#/' + parts.map(encodeURIComponent).join('/')

export function aller(...parts: string[]) {
  window.location.hash = lien(...parts).slice(1)
}
