import { useEffect, useState } from 'react'

/** Routage par hash (#/guides/fizz) : compatible avec tout hébergement statique et les liens directs. */
export function lireRoute(): string[] {
  return analyserHash(window.location.hash)
}

export function analyserHash(brut: string): string[] {
  const hash = brut.replace(/^#/, '').split('?')[0]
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

const positions = new Map<string, number>() // défilement mémorisé par adresse (retour arrière)

export function useRoute(): string[] {
  const [route, setRoute] = useState(lireRoute)
  useEffect(() => {
    const maj = (e: HashChangeEvent) => {
      const avant = e.oldURL.split('#')[1] ?? ''
      positions.set(avant, window.scrollY)
      const nouvelle = lireRoute()
      const ancienne = (avant.startsWith('/') ? avant.split('/') : avant.split('--')).filter(Boolean)
      setRoute(nouvelle)
      // Sur la carte, changer de zone ne fait pas remonter la page
      if (nouvelle[0] === 'carte' && ancienne[0] === 'carte') return
      // Changer de catégorie de guides ne fait pas remonter la page non plus
      const liste = (r: string[]) => r[0] === 'guides' && (!r[1] || r[1] === 'categorie')
      if (liste(nouvelle) && liste(ancienne)) return
      const cible = positions.get(window.location.hash.slice(1)) ?? 0
      requestAnimationFrame(() => window.scrollTo({ top: cible }))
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
