"""Construit la Faille de l'invocateur en 3D (modèles originaux, aucun asset Riot) et l'exporte en glTF.

Lancer (au choix) :
  - Blender installé : blender --background --python blender/construire_carte.py
  - module Python bpy :  python blender/construire_carte.py
Sorties : blender/sortie/faille-brut.glb (puis compressé par `npm run carte:compresser`)
          blender/faille.blend (à ouvrir dans Blender pour regarder ou retoucher)

Source des positions : src/data/carte3d.json (généré par blender/generer_elements.py).
Repère Blender : x vers la droite, y vers le haut de la carte (base bleue en bas à gauche), z en hauteur.
Chaque objet cliquable porte les propriétés personnalisées `id` et `zone`, exportées dans le glTF (extras).
Le script est idempotent : il repart d'une scène vide à chaque exécution.
"""
import json
import math
import pathlib
import random

import bpy  # en premier : il rend bmesh et mathutils importables
import bmesh
import numpy as np
from mathutils import Matrix, Vector

RACINE = pathlib.Path(__file__).resolve().parent.parent
DONNEES = json.loads((RACINE / 'src/data/carte3d.json').read_text(encoding='utf-8'))
S = DONNEES['taille']
N = 240  # résolution de la grille du terrain
random.seed(7)


def miroir(p):
    return (S - p[0], S - p[1])


def avec_miroir(listes):
    return listes + [[miroir(p) for p in l] for l in listes]


# ---------------------------------------------------------------- géographie (moitié bleue + symétrique)
VOIE_BOT = [(2.6, 1.1), (12.0, 1.1), (13.1, 1.7), (13.7, 2.8), (13.7, 12.2)]
VOIES = {
    'voie-bot': VOIE_BOT,
    'voie-top': [(y, x) for x, y in VOIE_BOT],
    'voie-mid': [(2.4, 2.4), (12.4, 12.4)],
}
LARGEUR_VOIE = {'voie-top': 0.62, 'voie-bot': 0.62, 'voie-mid': 0.52}
RIVIERE = [(1.2, 13.6), (2.6, 12.1), (3.6, 10.6), (4.5, 9.5), (6.0, 8.6), (7.4, 7.4),
           (8.8, 6.2), (10.3, 5.3), (11.2, 4.2), (12.2, 2.6), (13.6, 1.2)]
CHEMINS = avec_miroir([
    [(2.2, 4.4), (3.0, 5.4), (3.78, 6.44)],
    [(3.78, 6.44), (3.87, 7.9)],
    [(3.87, 7.9), (2.11, 8.45), (1.1, 8.7)],
    [(3.87, 7.9), (4.4, 8.9), (4.6, 9.4)],
    [(3.78, 6.44), (4.6, 6.3), (5.3, 5.7)],
    [(6.1, 5.1), (6.95, 5.46), (7.7, 6.3)],
    [(6.95, 5.46), (7.86, 4.01)],
    [(4.4, 2.2), (5.6, 3.0), (7.0, 3.6), (7.86, 4.01)],
    [(7.86, 4.01), (8.40, 2.70), (8.7, 1.2)],
    [(7.86, 4.01), (8.9, 4.8), (9.6, 5.4)],
    [(2.6, 10.9), (1.3, 11.6)],
    [(2.6, 10.9), (3.4, 10.4)],
    [(5.3, 7.3), (6.1, 8.1)],
    [(5.0, 9.6), (5.9, 9.2)],
])
CENTRE_BASE, RAYON_BASE = (0.3, 0.3), 4.85
ELEMENTS = DONNEES['elements']
pos_el = {e['id']: e['pos'] for e in ELEMENTS}
CLAIRIERES = [(e['pos'], 0.72 if e['kind'].startswith('buff') else 0.6)
              for e in ELEMENTS if e['kind'] in ('buff-bleu', 'buff-rouge', 'gromp', 'loups', 'raptors', 'krugs')]
FOSSES = {'fosse-baron': (pos_el['baron'], 0.95), 'fosse-dragon': (pos_el['dragon'], 0.95)}


# ---------------------------------------------------------------- champs de distance (numpy)
def dist_segment(P, a, b):
    a, b = np.array(a), np.array(b)
    ab = b - a
    t = np.clip(((P - a) @ ab) / (ab @ ab), 0, 1)
    return np.linalg.norm(P - (a + t[:, None] * ab), axis=1)


def dist_polyligne(P, pts):
    return np.min([dist_segment(P, pts[i], pts[i + 1]) for i in range(len(pts) - 1)], axis=0)


def dist_base(P, rouge):
    Q = np.array([S, S]) - P if rouge else P
    # quart de disque centré près du coin
    return np.linalg.norm(Q - np.array(CENTRE_BASE), axis=1) - RAYON_BASE


def lisse(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def champs(P):
    d = {k: dist_polyligne(P, v) - LARGEUR_VOIE[k] for k, v in VOIES.items()}
    d['riviere'] = dist_polyligne(P, RIVIERE) - 0.72
    d['chemins'] = np.min([dist_polyligne(P, c) for c in CHEMINS], axis=0) - 0.46
    d['clairieres'] = np.min([np.linalg.norm(P - np.array(c), axis=1) - r for c, r in CLAIRIERES], axis=0)
    d['base-bleue'] = dist_base(P, False)
    d['base-rouge'] = dist_base(P, True)
    for k, (c, r) in FOSSES.items():
        d[k] = np.linalg.norm(P - np.array(c), axis=1) - r
    return d


def hauteur_et_categorie(P):
    d = champs(P)
    marche = np.min(list(d.values()), axis=0)
    bord = np.minimum.reduce([P[:, 0], P[:, 1], S - P[:, 0], S - P[:, 1]])
    marche = np.maximum(marche, 0.3 - bord)  # remparts au bord de la carte
    bruit = (np.sin(P[:, 0] * 2.3) * np.cos(P[:, 1] * 1.9) + np.sin((P[:, 0] + P[:, 1]) * 3.7) * 0.5)
    mur = lisse(0.0, 0.35, marche)
    dans_riv = 1 - lisse(-0.35, 0.1, d['riviere'])
    dans_fosse = np.maximum(1 - lisse(-0.3, 0.05, d['fosse-baron']), 1 - lisse(-0.3, 0.05, d['fosse-dragon']))
    dans_base = 1 - lisse(-0.2, 0.1, np.minimum(d['base-bleue'], d['base-rouge']))
    sol = 0.1 * dans_base - 0.28 * dans_riv * (1 - dans_base) - 0.36 * dans_fosse
    h = mur * (0.62 + 0.09 * bruit) + (1 - mur) * sol
    # catégorie (priorité : fosses > bases > voies > rivière > jungle)
    cat = np.full(len(P), 'jungle', dtype=object)
    cat[d['riviere'] < 0] = 'riviere'
    for k in ('voie-mid', 'voie-top', 'voie-bot'):
        cat[d[k] < 0] = k
    cat[d['base-bleue'] < 0] = 'base-bleue'
    cat[d['base-rouge'] < 0] = 'base-rouge'
    cat[d['fosse-baron'] < 0.05] = 'fosse-baron'
    cat[d['fosse-dragon'] < 0.05] = 'fosse-dragon'
    return h, cat, mur, d


def hauteur(x, y):
    return float(hauteur_et_categorie(np.array([[x, y]]))[0][0])


# ---------------------------------------------------------------- matériaux
def hexa(h, a=1.0):
    h = h.lstrip('#')
    srgb = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    lin = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in srgb]
    return (*lin, a)


MATS = {}


def materiau(nom, couleur, emission=None, force=1.5, rugosite=0.8, metal=0.0, alpha=1.0, sommets=False):
    if nom in MATS:
        return MATS[nom]
    m = bpy.data.materials.new(nom)
    m.use_nodes = True
    bsdf = m.node_tree.nodes['Principled BSDF']
    bsdf.inputs['Base Color'].default_value = hexa(couleur)
    bsdf.inputs['Roughness'].default_value = rugosite
    bsdf.inputs['Metallic'].default_value = metal
    if emission:
        bsdf.inputs['Emission Color'].default_value = hexa(emission)
        bsdf.inputs['Emission Strength'].default_value = force
    if alpha < 1:
        bsdf.inputs['Alpha'].default_value = alpha
        m.surface_render_method = 'BLENDED' if hasattr(m, 'surface_render_method') else None
    if sommets:
        n = m.node_tree.nodes.new('ShaderNodeVertexColor')
        n.layer_name = 'Couleur'
        m.node_tree.links.new(n.outputs['Color'], bsdf.inputs['Base Color'])
    MATS[nom] = m
    return m


EQUIPE = {
    'bleue': dict(cristal='#47b8ff', bord='#3a5fb8', pierre='#8d97a8'),
    'rouge': dict(cristal='#ff5a3c', bord='#b0403a', pierre='#a8978d'),
}


# ---------------------------------------------------------------- terrain
def construire_terrain():
    xs = np.linspace(0, S, N + 1)
    X, Y = np.meshgrid(xs, xs)
    P = np.stack([X.ravel(), Y.ravel()], axis=1)
    H, CATV, MUR, D = hauteur_et_categorie(P)
    # couleur par sommet
    couleurs = {
        'jungle': '#3f5c30', 'riviere': '#2c5866', 'voie-top': '#b49d72', 'voie-mid': '#b49d72',
        'voie-bot': '#b49d72', 'base-bleue': '#6c80a3', 'base-rouge': '#9e7466',
        'fosse-baron': '#4d3b6b', 'fosse-dragon': '#7d5a34',
    }
    lin = {k: np.array(hexa(v)[:3]) for k, v in couleurs.items()}
    C = np.array([lin[c] for c in CATV])
    roche, sommet = np.array(hexa('#6b6553')[:3]), np.array(hexa('#4e6238')[:3])
    pente = np.clip(MUR * 2.2, 0, 1)[:, None] * np.clip((1 - MUR) * 3, 0, 1)[:, None]
    C = C * (1 - np.clip(MUR, 0, 1)[:, None]) + sommet * np.clip(MUR, 0, 1)[:, None]
    C = C * (1 - pente) + roche * pente
    C *= (0.9 + 0.1 * np.sin(P[:, 0] * 5.1 + P[:, 1] * 3.3))[:, None]  # légère variation
    V = np.stack([P[:, 0], P[:, 1], H], axis=1)

    # catégorie de chaque case (au centre)
    cs = (xs[:-1] + xs[1:]) / 2
    CX, CY = np.meshgrid(cs, cs)
    _, CATC, _, _ = hauteur_et_categorie(np.stack([CX.ravel(), CY.ravel()], axis=1))
    mat = materiau('Terrain', '#ffffff', rugosite=0.95, sommets=True)
    objets = {}
    for cat in sorted(set(CATC)):
        cases = np.nonzero(CATC == cat)[0]
        j, i = np.divmod(cases, N)
        quads = np.stack([j * (N + 1) + i, j * (N + 1) + i + 1, (j + 1) * (N + 1) + i + 1, (j + 1) * (N + 1) + i], axis=1)
        utilises, inverse = np.unique(quads.ravel(), return_inverse=True)
        faces = inverse.reshape(-1, 4)
        me = bpy.data.meshes.new(f'terrain-{cat}')
        me.from_pydata(V[utilises].tolist(), [], faces.tolist())
        attr = me.color_attributes.new('Couleur', 'FLOAT_COLOR', 'POINT')
        rgba = np.concatenate([C[utilises], np.ones((len(utilises), 1))], axis=1).astype(np.float32)
        attr.data.foreach_set('color', rgba.ravel())
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
        me.materials.append(mat)
        ob = bpy.data.objects.new(f'terrain-{cat}', me)
        ob['id'] = cat
        ob['zone'] = cat
        bpy.context.collection.objects.link(ob)
        objets[cat] = ob

    # eau : nappe semi-transparente au-dessus du lit de la rivière et des fosses
    eau = materiau('Eau', '#3fa9d0', emission='#1d6f95', force=0.2, rugosite=0.1, alpha=0.5)
    masque = (D['riviere'] < 0.15)
    j, i = np.divmod(np.arange(N * N), N)
    cases = np.nonzero(masque.reshape(N + 1, N + 1)[:-1, :-1].ravel()
                       & masque.reshape(N + 1, N + 1)[1:, 1:].ravel())[0]
    j, i = np.divmod(cases, N)
    quads = np.stack([j * (N + 1) + i, j * (N + 1) + i + 1, (j + 1) * (N + 1) + i + 1, (j + 1) * (N + 1) + i], axis=1)
    utilises, inverse = np.unique(quads.ravel(), return_inverse=True)
    Ve = V[utilises].copy()
    Ve[:, 2] = -0.13
    me = bpy.data.meshes.new('eau')
    me.from_pydata(Ve.tolist(), [], inverse.reshape(-1, 4).tolist())
    me.materials.append(eau)
    ob = bpy.data.objects.new('eau-riviere', me)
    ob['id'] = 'riviere'
    ob['zone'] = 'riviere'
    bpy.context.collection.objects.link(ob)
    return H.reshape(N + 1, N + 1)


# ---------------------------------------------------------------- outils de modélisation (bmesh)
class Modele:
    """Assemble des primitives dans un seul maillage, avec un matériau par primitive."""

    def __init__(self):
        self.bm = bmesh.new()
        self.mats = []

    def _ajoute(self, res, mat):
        if mat not in self.mats:
            self.mats.append(mat)
        idx = self.mats.index(mat)
        faces = {f for v in res['verts'] for f in v.link_faces}
        for f in faces:
            f.material_index = idx
            f.smooth = False

    @staticmethod
    def _m(pos, ech=(1, 1, 1), rot=(0, 0, 0)):
        R = (Matrix.Rotation(rot[2], 4, 'Z') @ Matrix.Rotation(rot[1], 4, 'Y') @ Matrix.Rotation(rot[0], 4, 'X'))
        return Matrix.Translation(Vector(pos)) @ R @ Matrix.Diagonal((*ech, 1))

    def cylindre(self, mat, pos, r1, r2, h, seg=12, ech=(1, 1, 1), rot=(0, 0, 0)):
        res = bmesh.ops.create_cone(self.bm, cap_ends=True, segments=seg, radius1=r1, radius2=r2, depth=h,
                                    matrix=self._m(pos, ech, rot))
        self._ajoute(res, mat)

    def sphere(self, mat, pos, r, ech=(1, 1, 1), sub=2, rot=(0, 0, 0)):
        res = bmesh.ops.create_icosphere(self.bm, subdivisions=sub, radius=r, matrix=self._m(pos, ech, rot))
        self._ajoute(res, mat)

    def boite(self, mat, pos, taille, rot=(0, 0, 0)):
        res = bmesh.ops.create_cube(self.bm, size=1, matrix=self._m(pos, taille, rot))
        self._ajoute(res, mat)

    def objet(self, nom, loc, proprietes=None):
        me = bpy.data.meshes.new(nom)
        self.bm.to_mesh(me)
        self.bm.free()
        for m in self.mats:
            me.materials.append(m)
        ob = bpy.data.objects.new(nom, me)
        ob.location = loc
        for k, v in (proprietes or {}).items():
            ob[k] = v
        bpy.context.collection.objects.link(ob)
        return ob


# ---------------------------------------------------------------- modèles
def m_tour(md, eq, ech=1.0):
    c = EQUIPE[eq]
    pierre, sombre = materiau(f'Pierre {eq}', c['pierre'], rugosite=0.7), materiau('Pierre sombre', '#4a4e58')
    bord = materiau(f'Liseré {eq}', c['bord'], metal=0.3, rugosite=0.5)
    cristal = materiau(f'Cristal {eq}', c['cristal'], emission=c['cristal'], force=2.5, rugosite=0.2)
    s = ech
    md.cylindre(sombre, (0, 0, 0.06 * s), 0.27 * s, 0.3 * s, 0.12 * s, seg=8)
    md.cylindre(pierre, (0, 0, 0.42 * s), 0.19 * s, 0.12 * s, 0.6 * s, seg=8)
    for a in range(4):
        ang = a * math.pi / 2 + math.pi / 4
        md.boite(bord, (math.cos(ang) * 0.17 * s, math.sin(ang) * 0.17 * s, 0.4 * s), (0.06 * s, 0.06 * s, 0.5 * s), rot=(0, 0, ang))
    md.cylindre(bord, (0, 0, 0.76 * s), 0.18 * s, 0.2 * s, 0.07 * s, seg=8)
    md.sphere(cristal, (0, 0, 0.98 * s), 0.12 * s, ech=(1, 1, 1.5), sub=1)


def m_inhibiteur(md, eq):
    c = EQUIPE[eq]
    sombre = materiau('Pierre sombre', '#4a4e58')
    bord = materiau(f'Liseré {eq}', c['bord'], metal=0.3, rugosite=0.5)
    cristal = materiau(f'Cristal {eq}', c['cristal'], emission=c['cristal'], force=2.5, rugosite=0.2)
    md.cylindre(sombre, (0, 0, 0.05), 0.34, 0.36, 0.1, seg=10)
    md.cylindre(bord, (0, 0, 0.13), 0.24, 0.27, 0.06, seg=10)
    for a in range(3):
        ang = a * 2 * math.pi / 3
        md.cylindre(bord, (math.cos(ang) * 0.25, math.sin(ang) * 0.25, 0.3), 0.04, 0.015, 0.36, seg=5)
    md.sphere(cristal, (0, 0, 0.42), 0.17, sub=2)


def m_nexus(md, eq):
    c = EQUIPE[eq]
    pierre, sombre = materiau(f'Pierre {eq}', c['pierre'], rugosite=0.7), materiau('Pierre sombre', '#4a4e58')
    bord = materiau(f'Liseré {eq}', c['bord'], metal=0.3, rugosite=0.5)
    or_ = materiau('Laiton', '#d8b46a', metal=0.8, rugosite=0.35)
    cristal = materiau(f'Cristal {eq}', c['cristal'], emission=c['cristal'], force=3, rugosite=0.2)
    md.cylindre(sombre, (0, 0, 0.1), 0.68, 0.72, 0.2, seg=12)
    md.cylindre(bord, (0, 0, 0.25), 0.5, 0.55, 0.1, seg=12)
    for a in range(6):
        ang = a * math.pi / 3
        md.boite(pierre, (math.cos(ang) * 0.55, math.sin(ang) * 0.55, 0.5), (0.1, 0.1, 0.6), rot=(0, 0, ang))
        md.cylindre(or_, (math.cos(ang) * 0.55, math.sin(ang) * 0.55, 0.85), 0.07, 0.0, 0.14, seg=4)
    md.sphere(cristal, (0, 0, 0.9), 0.3, ech=(1, 1, 1.8), sub=1)


def m_fontaine(md, eq):
    c = EQUIPE[eq]
    bord = materiau(f'Liseré {eq}', c['bord'], metal=0.3, rugosite=0.5)
    or_ = materiau('Laiton', '#d8b46a', metal=0.8, rugosite=0.35)
    eau = materiau(f'Source {eq}', c['cristal'], emission=c['cristal'], force=1.2, rugosite=0.1)
    md.cylindre(bord, (0, 0, 0.04), 0.8, 0.85, 0.08, seg=16)
    md.cylindre(eau, (0, 0, 0.1), 0.45, 0.45, 0.05, seg=16)
    md.cylindre(or_, (0, 0, 0.5), 0.09, 0.0, 0.8, seg=6)
    for a in range(8):
        ang = a * math.pi / 4
        md.boite(or_, (math.cos(ang) * 0.7, math.sin(ang) * 0.7, 0.15), (0.06, 0.06, 0.22), rot=(0, 0, ang))


def m_golem(md, corps, coeur, epines=None):
    md.sphere(corps, (0, 0, 0.35), 0.28, ech=(1, 0.9, 1.15), sub=1)
    md.sphere(corps, (0, 0.05, 0.72), 0.13, sub=1)
    for sx in (-1, 1):
        md.sphere(corps, (sx * 0.32, 0.05, 0.42), 0.11, ech=(1, 1, 1.4), sub=1)
        md.cylindre(corps, (sx * 0.14, 0, 0.08), 0.08, 0.06, 0.16, seg=6)
    md.sphere(coeur, (0, -0.24, 0.4), 0.08, sub=1)
    md.sphere(coeur, (0, -0.1, 0.75), 0.035, sub=1)
    if epines:
        for k in range(5):
            ang = -0.8 + k * 0.4
            md.cylindre(epines, (math.sin(ang) * 0.2, 0.18, 0.55 + 0.05 * math.cos(ang)), 0.05, 0.0, 0.22, seg=4,
                        rot=(-0.6, ang, 0))


def m_camp(md, kind):
    if kind == 'buff-bleu':
        m_golem(md, materiau('Golem bleu', '#4f6f9a', rugosite=0.6),
                materiau('Rune bleue', '#7fd6ff', emission='#57c8ff', force=3))
    elif kind == 'buff-rouge':
        m_golem(md, materiau('Ronce rouge', '#7d3a2c', rugosite=0.7),
                materiau('Rune rouge', '#ff7a4a', emission='#ff5a2a', force=3), epines=materiau('Épines', '#3b2a22'))
    elif kind == 'gromp':
        vert, oeil = materiau('Grompf', '#5f8a3a'), materiau('Œil doré', '#ffd35a', emission='#ffbf2a', force=1.5)
        md.sphere(vert, (0, 0, 0.2), 0.3, ech=(1.25, 1, 0.7), sub=2)
        for sx in (-1, 1):
            md.sphere(oeil, (sx * 0.12, -0.24, 0.33), 0.06, sub=1)
            md.sphere(vert, (sx * 0.3, -0.15, 0.06), 0.09, ech=(1, 1.4, 0.5), sub=1)
    elif kind == 'loups':
        gris, oeil = materiau('Loup', '#6a6e78'), materiau('Œil bleu', '#9fe8ff', emission='#7fdcff', force=2)
        for (x, y, s) in ((0, 0, 1.0), (-0.32, 0.22, 0.65), (0.32, 0.22, 0.65)):
            md.sphere(gris, (x, y, 0.2 * s), 0.16 * s, ech=(0.8, 1.4, 0.8), sub=1)
            md.cylindre(gris, (x, y - 0.25 * s, 0.28 * s), 0.08 * s, 0.03 * s, 0.18 * s, seg=5, rot=(math.pi / 2, 0, 0))
            md.sphere(oeil, (x, y - 0.3 * s, 0.32 * s), 0.025 * s, sub=0)
    elif kind == 'raptors':
        rouge, bec = materiau('Raptor', '#c0532f'), materiau('Bec', '#e8c47a')
        for k, s in enumerate([1.0] + [0.6] * 5):
            ang = k * 2 * math.pi / 6
            x, y = (0, 0) if k == 0 else (math.cos(ang) * 0.34, math.sin(ang) * 0.34)
            md.sphere(rouge, (x, y, 0.18 * s), 0.13 * s, ech=(1, 1, 1.2), sub=1)
            md.cylindre(bec, (x, y - 0.14 * s, 0.22 * s), 0.04 * s, 0.0, 0.12 * s, seg=4, rot=(math.pi / 2, 0, 0))
    elif kind == 'krugs':
        roc, lave = materiau('Roche krug', '#7a6248', rugosite=1), materiau('Lave', '#ff8a3a', emission='#ff6a1a', force=1.5)
        md.sphere(roc, (0, 0, 0.26), 0.3, sub=0, ech=(1.1, 1, 0.9))
        md.sphere(lave, (0, -0.22, 0.3), 0.06, sub=1)
        md.sphere(roc, (0.38, 0.12, 0.14), 0.16, sub=0)
    elif kind == 'carapateur':
        bleu, carap = materiau('Carapateur', '#3f8fb0'), materiau('Carapace', '#d7c48a', rugosite=0.5)
        md.sphere(bleu, (0, 0, 0.1), 0.22, ech=(1.3, 1, 0.45), sub=2)
        md.cylindre(carap, (0, 0, 0.24), 0.24, 0.05, 0.22, seg=7)
        for k in range(6):
            ang = k * math.pi / 3 + 0.5
            md.cylindre(bleu, (math.cos(ang) * 0.27, math.sin(ang) * 0.22, 0.05), 0.03, 0.02, 0.16, seg=4,
                        rot=(0, math.pi / 2, ang))
    elif kind == 'brousse':
        herbe = [materiau('Herbe haute', '#2f6b35'), materiau('Herbe haute claire', '#3f8240')]
        for k in range(9):
            a, r = random.uniform(0, 2 * math.pi), random.uniform(0, 0.3)
            md.cylindre(random.choice(herbe), (math.cos(a) * r, math.sin(a) * r, 0.15), 0.12, 0.0,
                        random.uniform(0.25, 0.4), seg=5, rot=(random.uniform(-.2, .2), random.uniform(-.2, .2), 0))


def m_baron(md):
    violet = materiau('Baron', '#6b3fa0', rugosite=0.5)
    sombre = materiau('Baron sombre', '#3a2260')
    oeil = materiau('Œil du Néant', '#e7a8ff', emission='#c46bff', force=4)
    for k in range(7):  # corps qui sort de la fosse en arc
        t = k / 6
        md.sphere(violet if k % 2 else sombre, (0.35 - 0.5 * t, 0.25 - 0.35 * t, 0.15 + 0.75 * math.sin(t * 2.3)),
                  0.3 - 0.12 * t, sub=1)
    tete = (-0.18, -0.15, 0.95)
    md.sphere(violet, tete, 0.22, ech=(1.1, 1.3, 0.9), sub=1)
    for sx in (-1, 1):
        md.sphere(oeil, (tete[0] + sx * 0.1, tete[1] - 0.22, tete[2] + 0.05), 0.045, sub=1)
        md.cylindre(sombre, (tete[0] + sx * 0.15, tete[1], tete[2] + 0.25), 0.06, 0.0, 0.35, seg=5, rot=(0.4, sx * 0.4, 0))
    for k in range(4):  # tentacules
        ang = k * math.pi / 2 + 0.4
        md.cylindre(sombre, (math.cos(ang) * 0.55, math.sin(ang) * 0.55, 0.2), 0.08, 0.02, 0.5, seg=5,
                    rot=(math.sin(ang) * 0.5, -math.cos(ang) * 0.5, 0))


def m_dragon(md):
    peau, aile = materiau('Dragon', '#c86a2a', rugosite=0.6), materiau('Aile', '#e0a050', rugosite=0.6)
    oeil = materiau('Œil du dragon', '#fff0a0', emission='#ffd04a', force=3)
    md.sphere(peau, (0, 0, 0.45), 0.3, ech=(0.9, 1.6, 0.85), sub=1)
    md.sphere(peau, (0, -0.55, 0.7), 0.17, ech=(1, 1.3, 1), sub=1)
    md.sphere(oeil, (0.08, -0.7, 0.76), 0.03, sub=0)
    md.sphere(oeil, (-0.08, -0.7, 0.76), 0.03, sub=0)
    md.cylindre(peau, (0, 0.7, 0.35), 0.12, 0.0, 0.7, seg=6, rot=(-1.4, 0, 0))
    for sx in (-1, 1):
        md.cylindre(aile, (sx * 0.5, 0.05, 0.75), 0.45, 0.0, 0.04, seg=3, ech=(1.2, 0.8, 1), rot=(0, sx * 0.5, 0))
        md.cylindre(peau, (sx * 0.18, -0.15, 0.15), 0.07, 0.05, 0.3, seg=5)
        md.cylindre(peau, (sx * 0.18, 0.3, 0.15), 0.07, 0.05, 0.3, seg=5)


def m_larves(md):
    violet, oeil = materiau('Larve', '#8a4fd0'), materiau('Œil du Néant', '#e7a8ff', emission='#c46bff', force=4)
    for (x, y) in ((0, 0), (-0.22, 0.15), (0.22, 0.15)):
        md.sphere(violet, (x, y, 0.1), 0.11, ech=(1, 1.4, 0.8), sub=1)
        md.sphere(oeil, (x, y - 0.14, 0.13), 0.03, sub=0)


def m_heraut(md):
    corps, oeil = materiau('Héraut', '#5a3a8a'), materiau('Grand œil', '#f0c0ff', emission='#d080ff', force=4)
    carap = materiau('Carapace du héraut', '#2e1f48')
    md.sphere(corps, (0, 0, 0.25), 0.22, ech=(1, 1.2, 0.9), sub=2)
    md.sphere(oeil, (0, -0.2, 0.3), 0.09, sub=1)
    md.cylindre(carap, (0, 0.1, 0.42), 0.22, 0.05, 0.2, seg=6)
    for sx in (-1, 1):
        md.cylindre(carap, (sx * 0.2, 0, 0.08), 0.06, 0.02, 0.18, seg=4)


def construire_elements():
    for e in ELEMENTS:
        md = Modele()
        k, eq = e['kind'], e.get('equipe')
        if k.startswith('tour'):
            m_tour(md, eq, 0.85 if k == 'tour-nexus' else 1.0)
        elif k == 'inhibiteur':
            m_inhibiteur(md, eq)
        elif k == 'nexus':
            m_nexus(md, eq)
        elif k == 'fontaine':
            m_fontaine(md, eq)
        elif k == 'baron':
            m_baron(md)
        elif k == 'dragon':
            m_dragon(md)
        elif k == 'larves':
            m_larves(md)
        elif k == 'heraut':
            m_heraut(md)
        else:
            m_camp(md, k)
        x, y = e['pos']
        ob = md.objet(e['id'], (x, y, hauteur(x, y)), {'id': e['id'], 'zone': e['zone']})
        # les créatures regardent vers le centre de leur camp / de la carte
        if k in ('buff-bleu', 'buff-rouge', 'gromp', 'loups', 'raptors', 'krugs', 'dragon', 'baron', 'heraut', 'larves'):
            ob.rotation_euler.z = math.atan2(S / 2 - y, S / 2 - x) + math.pi / 2


# ---------------------------------------------------------------- décor : arbres et rochers sur les murs de jungle
def construire_remparts():
    """Remparts de pierre au bord de chaque base, ouverts là où passent les voies."""
    for eq in ('bleue', 'rouge'):
        md = Modele()
        pierre = materiau(f'Pierre {eq}', EQUIPE[eq]['pierre'], rugosite=0.7)
        bord = materiau(f'Liseré {eq}', EQUIPE[eq]['bord'], metal=0.3, rugosite=0.5)
        cx, cy = CENTRE_BASE if eq == 'bleue' else miroir(CENTRE_BASE)
        sens = 1 if eq == 'bleue' else -1
        r = RAYON_BASE + 0.12
        n = 46
        for k in range(n + 1):
            a = math.pi / 2 * k / n
            x, y = cx + sens * r * math.cos(a), cy + sens * r * math.sin(a)
            if not (0.25 < x < S - 0.25 and 0.25 < y < S - 0.25):
                continue
            P = np.array([[x, y]])
            if min(float(dist_polyligne(P, v)[0]) - LARGEUR_VOIE[k2] for k2, v in VOIES.items()) < 0.25:
                continue  # ouverture pour la voie
            z = hauteur(x, y)
            md.boite(pierre, (x, y, z + 0.17), (0.36, 0.2, 0.34), rot=(0, 0, a + math.pi / 2))
            if k % 3 == 0:
                md.cylindre(bord, (x, y, z + 0.22), 0.1, 0.08, 0.46, seg=6)
        md.objet(f'remparts-{eq}', (0, 0, 0), {'id': f'base-{eq}', 'zone': f'base-{eq}'})


def construire_decor(H):
    md = Modele()
    feuillages = [materiau(f'Feuillage {i}', c, rugosite=0.9) for i, c in enumerate(['#2c5a2e', '#356b34', '#24502c', '#41733a'])]
    tronc = materiau('Tronc', '#5a4030')
    roche = materiau('Rocher', '#7a7466', rugosite=1)
    pris = set()
    pas = S / N
    for _ in range(9000):
        x, y = random.uniform(0.15, S - 0.15), random.uniform(0.15, S - 0.15)
        cle = (int(x / 0.3), int(y / 0.3))
        if cle in pris:
            continue
        h = H[int(round(y / pas)), int(round(x / pas))]
        if h < 0.5:
            continue
        pris.add(cle)
        if random.random() < 0.12:
            md.sphere(roche, (x, y, h + 0.05), random.uniform(0.1, 0.2), sub=0,
                      rot=(random.random(), random.random(), random.random()))
            continue
        s = random.uniform(0.75, 1.25)
        f = random.choice(feuillages)
        md.cylindre(tronc, (x, y, h + 0.07 * s), 0.035 * s, 0.03 * s, 0.14 * s, seg=4)
        md.cylindre(f, (x, y, h + 0.3 * s), 0.2 * s, 0.0, 0.42 * s, seg=6)
        md.cylindre(f, (x, y, h + 0.5 * s), 0.14 * s, 0.0, 0.32 * s, seg=6)
    md.objet('decor-arbres', (0, 0, 0))


# ---------------------------------------------------------------- scène, aperçu et export
def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    H = construire_terrain()
    construire_elements()
    construire_remparts()
    construire_decor(H)
    # caméra et soleil pour ouvrir le .blend avec une vue proche de celle du site
    soleil = bpy.data.objects.new('Soleil', bpy.data.lights.new('Soleil', 'SUN'))
    soleil.rotation_euler = (math.radians(50), 0, math.radians(30))
    bpy.context.collection.objects.link(soleil)
    cam = bpy.data.objects.new('Caméra', bpy.data.cameras.new('Caméra'))
    cam.location = (S / 2, -3.5, 15)
    cam.rotation_euler = (math.radians(38), 0, 0)
    bpy.context.collection.objects.link(cam)
    bpy.context.scene.camera = cam

    sortie = RACINE / 'blender/sortie/faille-brut.glb'
    sortie.parent.mkdir(parents=True, exist_ok=True)
    selection = [o for o in bpy.context.scene.objects if o.type == 'MESH']
    for o in bpy.context.scene.objects:
        o.select_set(o in selection)
    bpy.ops.export_scene.gltf(filepath=str(sortie), export_format='GLB', use_selection=True, export_extras=True,
                              export_yup=True, export_apply=True, export_vertex_color='ACTIVE',
                              export_cameras=False, export_lights=False)
    bpy.ops.wm.save_as_mainfile(filepath=str(RACINE / 'blender/faille.blend'))
    print('Export :', sortie, sortie.stat().st_size // 1024, 'Ko')


main()
