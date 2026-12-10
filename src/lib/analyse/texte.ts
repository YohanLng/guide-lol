// Mise en mots des données de kit : noms de contrôles, recharges, références aux sorts.
import type { Controle, SortProfil, TypeControle } from './profil'

export const NOM_CONTROLE: Record<TypeControle, string> = {
  etourdissement: 'étourdissement',
  projection: 'projection',
  immobilisation: 'immobilisation',
  charme: 'charme',
  peur: 'peur',
  provocation: 'provocation',
  silence: 'silence',
  suppression: 'suppression',
  sommeil: 'sommeil',
  metamorphose: 'métamorphose',
  attraction: 'attraction',
  cloue: 'cloué au sol (ruées impossibles)',
  aveuglement: 'aveuglement',
  desarmement: 'désarmement',
  ralentissement: 'ralentissement',
}

export const nb = (n: number) => (Math.round(n * 100) / 100).toLocaleString('fr-FR')

export function duree(c: Controle) {
  if (!c.duree) return NOM_CONTROLE[c.type]
  const [a, b] = c.duree
  return a === b ? `${NOM_CONTROLE[c.type]} de ${nb(a)} s` : `${NOM_CONTROLE[c.type]} de ${nb(a)} à ${nb(b)} s`
}

export const listeControles = (cs: Controle[]) => phrase(cs.map(duree))

/** « a », « a et b », « a, b et c ». */
export function phrase(l: string[]) {
  if (l.length <= 1) return l[0] ?? ''
  return `${l.slice(0, -1).join(', ')} et ${l[l.length - 1]}`
}

/** « ton E (Charme) » / « son R (Destin scellé) ». */
export const ref = (s: SortProfil, qui: 'ton' | 'son' | 'le') => `${qui} ${s.touche} (${s.nom})`

/** Recharge lisible : « 12 s », « 22 s au rang 1, 10 s au rang 5 », « 120 s au niveau 6 ». */
export function recharge(s: SortProfil) {
  const r = s.recharges.filter((x) => x > 0)
  if (!r.length) return ''
  const a = r[0]
  const b = r[r.length - 1]
  if (s.touche === 'R') return a === b ? `${nb(a)} s` : `${nb(a)} s au niveau 6, ${nb(b)} s au niveau 16`
  return a === b ? `${nb(a)} s` : `${nb(a)} s au rang 1, ${nb(b)} s au rang max`
}
export const recharge1 = (s: SortProfil) => {
  const r = s.recharges.find((x) => x > 0)
  return r ? `${nb(r)} s` : ''
}

/** Petite variation déterministe de formulation, stable pour une même paire. */
export function choix<T>(graine: string, options: T[]): T {
  let h = 0
  for (const ch of graine) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return options[h % options.length]
}

export const majuscule = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s)
