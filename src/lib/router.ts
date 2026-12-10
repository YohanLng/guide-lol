import { useEffect, useState } from 'react'

/** Routage par hash (#/guides/fizz) : compatible avec tout hébergement statique et les liens directs. */
export function lireRoute(): string[] {
  const hash = window.location.hash.replace(/^#/, '').split('?')[0]
  // Deux formats acceptés : "#/guides/fizz" (normal) et "#guides--fizz" (lien court compatible avec tous les hébergeurs).
  const morceaux = hash.startsWith('/') ? hash.split('/') : hash.split('--')
  return morceaux.filter(Boolean).map((m) => {
    try {
      return decodeURIComponent(m)
    } catch {
      return m
    }
  })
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
