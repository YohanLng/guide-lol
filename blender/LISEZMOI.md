# Carte 3D de la Faille (Blender)

Modèle 3D **original** (aucun fichier ni texture de Riot), construit entièrement par script.
Positions approximatives, relevées de mémoire, à affiner.

| Fichier | Rôle |
|---|---|
| `generer_elements.py` | liste des 72 éléments (tours, inhibiteurs, nexus, fontaines, camps, monstres, brousses) et leurs positions → `src/data/carte3d.json` |
| `construire_carte.py` | terrain (voies, rivière, fosses, murs de jungle, bases), modèles, décor ; export glTF + `faille.blend` |
| `faille.blend` | la scène, à ouvrir dans Blender pour regarder ou retoucher |

## Reconstruire
```bash
npm run carte:elements                         # si les positions changent
blender --background --python blender/construire_carte.py   # ou : pip install bpy && npm run carte:construire
npm run carte:compresser                       # → public/carte/faille.json (glTF autonome, ~1 Mo)
```
Chaque objet cliquable porte les propriétés `id` et `zone` (panneau « Propriétés personnalisées » dans Blender).
Une retouche faite à la main dans le `.blend` est écrasée à la reconstruction : reporter les changements dans le script.
