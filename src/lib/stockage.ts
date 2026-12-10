import { useCallback, useState, useSyncExternalStore } from 'react'

const PREFIXE = 'guide-lol:'

/** Lecture tolérante : une valeur corrompue ou d'un autre type renvoie le défaut (jamais d'écran blanc). */
export function lireListe(brut: string | null): string[] | null {
  if (brut === null) return null
  try {
    const v: unknown = JSON.parse(brut)
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : null
  } catch {
    return null
  }
}

/** Petit magasin en mémoire par clé ; localStorage ne sert que de persistance (écriture best-effort). */
const valeurs = new Map<string, unknown>()
const abonnes = new Map<string, Set<() => void>>()

function charger<T>(cle: string, defaut: T, valider: (brut: string | null) => T | null): T {
  if (!valeurs.has(cle)) {
    let brut: string | null = null
    try {
      brut = localStorage.getItem(PREFIXE + cle)
    } catch {
      /* stockage indisponible */
    }
    valeurs.set(cle, valider(brut) ?? defaut)
  }
  return valeurs.get(cle) as T
}

function notifier(cle: string) {
  abonnes.get(cle)?.forEach((f) => f())
}

if (typeof window !== 'undefined') {
  // Synchronisation entre onglets
  window.addEventListener('storage', (e) => {
    if (e.key?.startsWith(PREFIXE)) {
      const cle = e.key.slice(PREFIXE.length)
      valeurs.delete(cle)
      notifier(cle)
    }
  })
}

export function usePersistant<T>(cle: string, defaut: T, valider: (brut: string | null) => T | null): [T, (f: (v: T) => T) => void] {
  const subscribe = useCallback(
    (f: () => void) => {
      if (!abonnes.has(cle)) abonnes.set(cle, new Set())
      abonnes.get(cle)!.add(f)
      return () => abonnes.get(cle)!.delete(f)
    },
    [cle],
  )
  const valeur = useSyncExternalStore(subscribe, () => charger(cle, defaut, valider))
  const maj = useCallback(
    (f: (v: T) => T) => {
      const nouvelle = f(charger(cle, defaut, valider))
      valeurs.set(cle, nouvelle)
      try {
        localStorage.setItem(PREFIXE + cle, JSON.stringify(nouvelle))
      } catch {
        /* stockage plein ou désactivé : la valeur reste en mémoire pour la visite */
      }
      notifier(cle)
    },
    // defaut et valider sont des constantes de module chez tous les appelants
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cle],
  )
  return [valeur, maj]
}

const VIDE: string[] = []

function useListe(cle: string) {
  const [liste, setListe] = usePersistant<string[]>(cle, VIDE, lireListe)
  return {
    liste,
    contient: (x: string) => liste.includes(x),
    basculer: (x: string) => setListe((l) => (l.includes(x) ? l.filter((y) => y !== x) : [...l, x])),
    ajouter: (x: string) => setListe((l) => (l.includes(x) ? l : [...l, x])),
    vider: () => setListe(() => []),
  }
}

/** Favori = "type:id", ex. "champion:fizz", "matchup:fizz/zed", "terme:freeze". */
export function useFavoris() {
  const l = useListe('favoris')
  return { favoris: l.liste, estFavori: l.contient, basculer: l.basculer, vider: l.vider }
}

/** Progression = ids cochés (étapes "etape:<id>", exercices "exo:<id>", scénarios réussis "macro:<id>"). */
export function useProgression() {
  const l = useListe('progression')
  return { faits: l.liste, estFait: l.contient, basculer: l.basculer, marquer: l.ajouter }
}

/** État de session (filtres) : survit au retour arrière, oublié à la fermeture de l'onglet. */
export function useEtatSession<T extends string>(cle: string, defaut: T): [T, (v: T) => void] {
  const [v, setV] = useState<T>(() => {
    try {
      return (sessionStorage.getItem(PREFIXE + cle) as T | null) ?? defaut
    } catch {
      return defaut
    }
  })
  const maj = (n: T) => {
    setV(n)
    try {
      sessionStorage.setItem(PREFIXE + cle, n)
    } catch {
      /* ignoré */
    }
  }
  return [v, maj]
}
