// Convertit public/carte/faille.gltf + .bin (sortie de gltfpack) en un seul fichier JSON autonome
// (tampon binaire en base64). Le format JSON est servi partout, y compris dans la version artefact Claude.
import { readFileSync, writeFileSync, rmSync } from 'node:fs'
const dossier = new URL('../public/carte/', import.meta.url)
const gltf = JSON.parse(readFileSync(new URL('faille.gltf', dossier), 'utf8'))
for (const b of gltf.buffers ?? []) {
  if (!b.uri || b.uri.startsWith('data:')) continue
  const fichier = new URL(b.uri, dossier)
  b.uri = 'data:application/octet-stream;base64,' + readFileSync(fichier).toString('base64')
  rmSync(fichier)
}
writeFileSync(new URL('faille.json', dossier), JSON.stringify(gltf))
rmSync(new URL('faille.gltf', dossier))
console.log('public/carte/faille.json écrit')
