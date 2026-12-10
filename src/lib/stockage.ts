import { useCallback, useEffect, useState } from 'react'

const PREFIXE = 'guide-lol:'

function lire<T>(cle: string, defaut: T): T {
  try {
    const v = localStorage.getItem(PREFIXE + cle)
    return v === null ? defaut : (JSON.parse(v) as T)
  } catch {
    return defaut
  }
}

/** État persistant dans localStorage, synchronisé entre composants et onglets. */
export function usePersistant<T>(cle: string, defaut: T): [T, (f: (v: T) => T) => void] {
  const [valeur, setValeur] = useState<T>(() => lire(cle, defaut))
  useEffect(() => {
    const surChangement = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail
      if (e.type === 'storage' || detail === cle) setValeur(lire(cle, defaut))
    }
    window.addEventListener('guide-lol-stockage', surChangement)
    window.addEventListener('storage', surChangement)
    return () => {
      window.removeEventListener('guide-lol-stockage', surChangement)
      window.removeEventListener('storage', surChangement)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cle])
  const maj = useCallback(
    (f: (v: T) => T) => {
      const nouvelle = f(lire(cle, defaut))
      try {
        localStorage.setItem(PREFIXE + cle, JSON.stringify(nouvelle))
      } catch {
        /* stockage plein ou désactivé : on garde l'état en mémoire */
      }
      setValeur(nouvelle)
      window.dispatchEvent(new CustomEvent('guide-lol-stockage', { detail: cle }))
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cle],
  )
  return [valeur, maj]
}

/** Favori = "type:id", ex. "champion:fizz", "matchup:fizz/zed", "terme:freeze". */
export function useFavoris() {
  const [favoris, setFavoris] = usePersistant<string[]>('favoris', [])
  const estFavori = (cle: string) => favoris.includes(cle)
  const basculer = (cle: string) =>
    setFavoris((l) => (l.includes(cle) ? l.filter((x) => x !== cle) : [...l, cle]))
  return { favoris, estFavori, basculer }
}

/** Progression = ids cochés (étapes "etape:<id>", exercices "exo:<id>", scénarios réussis "macro:<id>"). */
export function useProgression() {
  const [faits, setFaits] = usePersistant<string[]>('progression', [])
  const estFait = (cle: string) => faits.includes(cle)
  const basculer = (cle: string) =>
    setFaits((l) => (l.includes(cle) ? l.filter((x) => x !== cle) : [...l, cle]))
  const marquer = (cle: string) => setFaits((l) => (l.includes(cle) ? l : [...l, cle]))
  return { faits, estFait, basculer, marquer }
}
