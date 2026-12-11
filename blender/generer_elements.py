"""Génère src/data/carte3d.json : la liste des éléments de la carte 3D et leurs positions.

Repère : unités de jeu / 1000 (la Faille fait ~14,8 x 14,8). Base bleue en bas à gauche (0, 0),
base rouge en haut à droite. Positions approximatives (relevées de mémoire, à affiner) :
seule la moitié bleue est décrite, la moitié rouge est son symétrique par rapport au centre.
Usage : python3 blender/generer_elements.py
"""
import json, pathlib

S = 14.8  # côté de la carte
def miroir(p): return [round(S - p[0], 3), round(S - p[1], 3)]

VOIES = {'top': 'du haut', 'mid': 'du milieu', 'bot': 'du bas'}
# Moitié bleue. Pour le rouge, la voie top bleue a pour symétrique la voie bot rouge, etc.
tours = {
    ('top', 'ext'): (0.98, 10.44), ('top', 'int'): (1.51, 6.70), ('top', 'inhib'): (1.17, 4.29),
    ('mid', 'ext'): (5.85, 6.40), ('mid', 'int'): (5.05, 4.81), ('mid', 'inhib'): (3.65, 3.70),
    ('bot', 'ext'): (10.50, 1.03), ('bot', 'int'): (6.92, 1.48), ('bot', 'inhib'): (4.28, 1.25),
}
inhibs = {'top': (1.17, 3.57), 'mid': (3.20, 3.21), 'bot': (3.45, 1.24)}
NOM_TOUR = {'ext': 'extérieure', 'int': 'intérieure', 'inhib': "d'inhibiteur"}
SYM_VOIE = {'top': 'bot', 'mid': 'mid', 'bot': 'top'}
camps = [  # id, kind, nom, position (côté bleu)
    ('buff-bleu', 'buff-bleu', 'Buff bleu (Sentinelle bleue)', (3.87, 7.90)),
    ('buff-rouge', 'buff-rouge', 'Buff rouge (Ronce-dos rouge)', (7.86, 4.01)),
    ('gromp', 'gromp', 'Grompf', (2.11, 8.45)),
    ('loups', 'loups', 'Loups', (3.78, 6.44)),
    ('raptors', 'raptors', 'Raptors', (6.95, 5.46)),
    ('krugs', 'krugs', 'Krugs', (8.40, 2.70)),
]
brousses = [  # id, nom, position (côté bleu)
    ('riviere-mid', 'Brousse de rivière près du mid', (6.45, 8.35)),
    ('pixel', 'Brousse « pixel » (rivière)', (5.55, 9.05)),
    ('tri', 'Tri-brousse', (2.55, 10.95)),
    ('top-lane-1', 'Brousse de voie (top)', (0.55, 12.35)),
    ('top-lane-2', 'Brousse de voie (top)', (1.35, 13.55)),
    ('mid-cote', 'Brousse de côté du mid', (5.35, 7.25)),
    ('buff-bleu', 'Brousse près du buff bleu', (3.30, 9.05)),
    ('raptors', 'Brousse près des raptors', (6.35, 4.70)),
    ('buff-rouge', 'Brousse près du buff rouge', (8.85, 3.65)),
    ('dragon-entree', 'Brousse à l’entrée du dragon', (8.95, 5.60)),
    ('krugs', 'Brousse des krugs', (9.20, 2.05)),
]

el = []
for camp, (equipe, nom_eq) in (('bleue', ('bleue', 'bleue')), ('rouge', ('rouge', 'rouge'))):
    rouge = camp == 'rouge'
    pos = (lambda p: miroir(p)) if rouge else (lambda p: [p[0], p[1]])
    for (voie, rang), p in tours.items():
        v = SYM_VOIE[voie] if rouge else voie
        el.append(dict(id=f'tour-{equipe}-{v}-{rang}', zone='tours', kind=f'tour-{rang}', equipe=equipe,
                       nom=f'Tour {NOM_TOUR[rang]} {VOIES[v]} ({equipe})', pos=pos(p)))
    for i, p in enumerate([(1.75, 2.27), (2.18, 1.81)], 1):
        el.append(dict(id=f'tour-{equipe}-nexus-{i}', zone='tours', kind='tour-nexus', equipe=equipe,
                       nom=f'Tour du nexus n°{i} ({equipe})', pos=pos(p)))
    for voie, p in inhibs.items():
        v = SYM_VOIE[voie] if rouge else voie
        el.append(dict(id=f'inhibiteur-{equipe}-{v}', zone='inhibiteurs', kind='inhibiteur', equipe=equipe,
                       nom=f'Inhibiteur {VOIES[v]} ({equipe})', pos=pos(p)))
    el.append(dict(id=f'nexus-{equipe}', zone='nexus', kind='nexus', equipe=equipe,
                   nom=f'Nexus {equipe}', pos=pos((1.55, 1.62))))
    el.append(dict(id=f'fontaine-{equipe}', zone=f'base-{equipe}', kind='fontaine', equipe=equipe,
                   nom=f'Fontaine {equipe}', pos=pos((0.85, 0.85))))
    for cid, kind, nom, p in camps:
        zone = cid if cid.startswith('buff') else 'jungle'
        el.append(dict(id=f'{cid}-{equipe}', zone=zone, kind=kind, equipe=equipe,
                       nom=f'{nom} – jungle {equipe}', pos=pos(p)))
    for bid, nom, p in brousses:
        el.append(dict(id=f'brousse-{bid}-{equipe}', zone='brousses', kind='brousse', equipe=equipe,
                       nom=f'{nom} – moitié {equipe}', pos=pos(p)))
# Neutres
el += [
    dict(id='baron', zone='fosse-baron', kind='baron', nom='Baron Nashor', pos=[5.01, 10.47]),
    dict(id='dragon', zone='fosse-dragon', kind='dragon', nom='Dragon élémentaire', pos=miroir((5.01, 10.47))),
    dict(id='larves-du-neant', zone='larves', kind='larves', nom='Larves du Néant', pos=[4.45, 10.95]),
    dict(id='heraut-de-la-faille', zone='heraut', kind='heraut', nom='Héraut de la Faille', pos=[5.55, 10.95]),
    dict(id='carapateur-haut', zone='carapateur', kind='carapateur', nom='Carapateur (rivière du haut)', pos=[4.40, 9.60]),
    dict(id='carapateur-bas', zone='carapateur', kind='carapateur', nom='Carapateur (rivière du bas)', pos=miroir((4.40, 9.60))),
]
ids = [e['id'] for e in el]
assert len(ids) == len(set(ids)), 'ids en double'
out = pathlib.Path(__file__).resolve().parent.parent / 'src/data/carte3d.json'
out.write_text(json.dumps({'taille': S, 'elements': el}, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
print(len(el), 'éléments ->', out)
