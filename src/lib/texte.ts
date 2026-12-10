/** Normalise pour la recherche : minuscules, sans accents ni ponctuation. */
export function normaliser(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’'`]/g, ' ')
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function slug(s: string): string {
  return normaliser(s).replace(/ /g, '-')
}
