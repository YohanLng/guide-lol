# Identifiants partagés (contrat entre fichiers de données)

## Objets (src/data/objets.ts doit contenir EXACTEMENT ces ids, + d'autres si utile)
anneau-doran, lame-doran, bouclier-doran, sceau-noir, larme, potion, potion-rechargeable,
bottes-sorcier, bottes-lucidite, sandales-mercure, bottes-acier, jambieres-berserker,
ceinture-hextech, compagnon-luden, flamme-ombre, sablier-zhonya, coiffe-rabadon, baton-vide,
voile-banshee, fleau-liche, malignance, morellonomicon, mejai, ange-seraphin, propulsion-cosmique,
tempete, lame-infinie, lame-ruinee, shiv-statikk, soif-de-sang, danse-de-la-mort, ange-gardien,
arc-bouclier, rappel-mortel, lame-navori, terminus, sterak,
composants : tome-ampli, baguette-explosive, lame-longue, cape-agilite, codex-diabolique, sablier-brise

## Dictionnaire (src/data/dictionnaire.ts doit contenir au minimum ces ids)
last-hit, cs, vague, freeze, slow-push, fast-push, crash, reset-vague, recall, roam, gank, ward,
vision, balise-controle, brousse, tour, plaques, inhibiteur, nexus, dragon, ame-dragon, baron,
heraut, larves, carapateur, buff-bleu, buff-rouge, jungle, invade, priorite, tempo, split-push,
macro, micro, trade, all-in, poke, burst, cc, skillshot, cooldown, acceleration, mana, ad, ap,
armure, resistance-magique, penetration, letalite, pv, power-spike, snowball, prime, objectif,
embrasement, saut-eclair, teleportation, minimap, timer, kite, peel, engage, focus, zone, kda,
bouclier, sustain, level-up, mid, top, bot, support, jungler, assassin, mage, combattant

## Zones de carte (src/data/carte.ts : un ZoneCarte par id)
voie-top, voie-mid, voie-bot, base-bleue, base-rouge, tours, inhibiteurs, nexus, riviere,
carapateur, fosse-baron, fosse-dragon, buff-bleu, buff-rouge, jungle, larves, heraut, brousses

## Champions
fizz, yone, ahri (src/data/champions/<id>.ts, export const <id>: Champion)
