import type { Champion } from '../types'

export const ahri: Champion = {
  id: "ahri",
  nom: "Ahri",
  titre: "La renarde à neuf queues",
  role: "Mage mobile",
  couleur: "#d9508f",
  difficulte: 1,
  pitch:
    "Ahri est mobile et utile dans toutes les parties. C’est un excellent choix pour apprendre le mid : son charme t’entraîne à viser, et son ultime pardonne beaucoup d’erreurs.",
  forces: [
    "Très mobile grâce à son ultime en trois ruées.",
    "Son charme (E) lance les combats ou arrête un assassin.",
    "Récupère des PV grâce à son passif.",
    "Bon farm à distance grâce à son orbe (A).",
  ],
  faiblesses: [
    "Son charme est bloqué par les sbires.",
    "Dégâts moins explosifs que ceux des vrais assassins.",
    "Sans ultime, elle est vulnérable aux assassins.",
    "Elle doit toucher ses sorts pour être efficace.",
  ],
  sorts: [
    {
      touche: "P",
      nom: "Vol d’essence",
      resume: "Après avoir tué un certain nombre de sbires ou de monstres, Ahri récupère des PV. Les éliminations de champions la soignent aussi.",
      conseil: "Ce soin t’aide à rester en voie : farme régulièrement plutôt que de rentrer à la base trop tôt.",
    },
    {
      touche: "A",
      nom: "Orbe illusoire",
      resume: "Ahri lance un orbe qui part en ligne droite puis revient vers elle. Il inflige des dégâts à l’aller et au retour.",
      conseil: "Place-toi pour que l’orbe touche à l’aller et au retour. Le retour fait très mal.",
    },
    {
      touche: "Z",
      nom: "Feu de renard",
      resume: "Ahri invoque des flammes qui attaquent les ennemis proches et gagne un court bonus de vitesse.",
      conseil: "Utilise-le quand tu es au contact d’un champion, ou pour fuir grâce au bonus de vitesse.",
    },
    {
      touche: "E",
      nom: "Charme",
      resume: "Ahri envoie un baiser qui charme le premier ennemi touché : il marche vers elle et subit plus de dégâts de ses sorts.",
      conseil: "Vise entre les sbires ou attends que la cible soit à découvert. Enchaîne toujours avec ton A.",
    },
    {
      touche: "R",
      nom: "Ruée spirituelle",
      resume: "Ahri fonce dans la direction choisie et tire des éclairs sur les ennemis proches. Elle peut relancer la ruée plusieurs fois.",
      conseil: "Garde au moins une ruée pour fuir. Les éliminations de champions peuvent prolonger ton ultime.",
    },
  ],
  ordreCompetences: "R > A > Z > E (A au niveau 1, E au niveau 2 ou 3)",
  sortsInvocateur: ["Saut éclair", "Embrasement"],
  runes: [
    {
      nom: "Électrocution (agressive)",
      principale: "Domination",
      cle: "Électrocution",
      lignes: ["Goût du sang", "Collection de globes oculaires", "Chasseur ultime"],
      secondaire: "Sorcellerie",
      lignesSecondaires: ["Bande de mana", "Transcendance"],
      fragments: ["Force adaptative", "Force adaptative", "PV croissants"],
      pourquoi:
        "Ton combo E > A > Z déclenche facilement Électrocution. Chasseur ultime réduit le temps de recharge de ton ultime.",
    },
    {
      nom: "Comète arcanique (poke)",
      principale: "Sorcellerie",
      cle: "Comète arcanique",
      lignes: ["Bande de mana", "Transcendance", "Brûlure"],
      secondaire: "Inspiration",
      lignesSecondaires: ["Livraison de biscuits", "Perspicacité cosmique"],
      fragments: ["Force adaptative", "Force adaptative", "PV croissants"],
      pourquoi:
        "Pour un matchup difficile où tu veux toucher l’adversaire de loin avec ton A sans prendre de risques.",
    },
  ],
  builds: [
    {
      nom: "Standard",
      quand: "La plupart des parties : burst rapide et bonne gestion du mana.",
      objetsDepart: ["anneau-doran", "potion"],
      objetsCoeur: ["malignance", "flamme-ombre", "coiffe-rabadon"],
      bottes: "bottes-sorcier",
      situationnels: ["baton-vide", "sablier-zhonya", "voile-banshee", "mejai"],
    },
    {
      nom: "Contre assassins",
      quand: "Quand Zed, Talon, Katarina ou d’autres assassins cherchent à te tuer.",
      objetsDepart: ["anneau-doran", "potion"],
      objetsCoeur: ["compagnon-luden", "sablier-zhonya", "voile-banshee"],
      bottes: "bottes-lucidite",
      situationnels: ["coiffe-rabadon", "baton-vide", "propulsion-cosmique"],
    },
  ],
  combos: [
    {
      nom: "Poke de base",
      touches: "A (aller-retour)",
      quand: "Quand l’adversaire s’approche pour prendre un sbire.",
      difficulte: 1,
    },
    {
      nom: "Combo charme",
      touches: "E > A > Z",
      quand: "Quand ton charme touche : enchaîne immédiatement pour le maximum de dégâts.",
      difficulte: 1,
    },
    {
      nom: "Combo complet",
      touches: "R > E > A > Z > R",
      quand: "À partir du niveau 6 : tu te rapproches avec R pour mieux viser le charme, puis tu finis la cible.",
      difficulte: 2,
    },
    {
      nom: "Charme surprise",
      touches: "E > Saut éclair",
      quand: "Lance le charme puis Saut éclair pendant l’animation : le charme part de ta nouvelle position. Idéal pour surprendre une cible, demande de l’entraînement.",
      difficulte: 3,
    },
  ],
  phases: [
    {
      phase: "Début de partie",
      objectif: "Farmer avec ton A et harceler l’adversaire sans gaspiller ton mana.",
      conseils: [
        "Utilise ton A pour toucher plusieurs sbires et l’adversaire en même temps.",
        "Ne lance ton E que lorsque l’adversaire est à découvert.",
        "Surveille ton mana : à moins d’un tiers, joue plus prudemment.",
        "Garde ton Z pour les échanges, pas pour farmer.",
      ],
    },
    {
      phase: "Milieu de partie",
      objectif: "Roamer avec ton ultime et aider ton équipe.",
      conseils: [
        "Après le niveau 6, pousse ta vague et va aider une voie voisine.",
        "Ton charme depuis une brousse est un engagement parfait.",
        "Place des balises de vision avant de traverser la jungle.",
        "Participe aux combats pour les dragons : ta mobilité est un atout.",
      ],
    },
    {
      phase: "Fin de partie",
      objectif: "Charmer les cibles importantes et rester en vie.",
      conseils: [
        "Reste derrière ton tank et cherche à charmer le premier ennemi qui avance.",
        "Garde une ruée de ton R pour t’éloigner du danger.",
        "Choisis le bon moment : charme un carry isolé, ou protège ton tireur.",
        "Ne pousse pas une voie latérale en solo sans vision.",
      ],
    },
  ],
  matchups: [
    {
      adversaire: "Zed",
      difficulte: 2,
      resume: "Il veut te tuer d’un coup : ton charme et ton ultime sont tes protections.",
      niveaux1a5: "Farme avec ton A. Charme-le quand il passe par ses ombres pour échanger.",
      dangers: [
        "Son ultime (R), qui le rapproche et marque sa cible.",
        "Son ombre (Z), qui lui donne de la portée.",
      ],
      fenetres: [
        "Quand il arrive sur toi avec son R : charme-le juste après.",
        "Quand son ombre est en temps de recharge.",
      ],
      objets: "Sablier de Zhonya pour annuler son ultime.",
    },
    {
      adversaire: "Syndra",
      difficulte: 2,
      resume: "Elle te poke plus fort : farme prudemment et attends ton niveau 6.",
      niveaux1a5: "Évite ses sphères et son E. Reste derrière tes sbires et farme avec ton A.",
      dangers: [
        "Son étourdissement (E).",
        "Son ultime (R), qui fait de gros dégâts.",
      ],
      fenetres: [
        "Quand elle a raté son E.",
        "Au niveau 6, utilise ton ultime pour l’approcher et la charmer.",
      ],
    },
    {
      adversaire: "Katarina",
      difficulte: 1,
      resume: "Ton charme interrompt son ultime : c’est un bon matchup pour toi.",
      niveaux1a5: "Pousse ta vague avec ton A et évite ses dagues au sol.",
      dangers: [
        "Son ultime (R), qui touche tout autour d’elle.",
        "Ses dagues au sol, qui infligent de gros dégâts.",
      ],
      fenetres: [
        "Quand elle lance son R : charme-la pour l’interrompre.",
        "Quand elle saute sur un sbire proche de toi.",
      ],
    },
    {
      adversaire: "Yasuo",
      difficulte: 2,
      resume: "Son mur de vent bloque tes sorts : attends qu’il l’utilise.",
      niveaux1a5: "Pousse avec ton A et garde tes distances avec sa tornade (troisième A).",
      dangers: [
        "Son mur de vent (Z), qui bloque ton A et ton E.",
        "Sa tornade, qui le prépare à lancer son ultime.",
      ],
      fenetres: [
        "Quand son mur de vent est en temps de recharge.",
        "Quand son bouclier passif est tombé.",
      ],
    },
    {
      adversaire: "Viktor",
      difficulte: 2,
      resume: "Il domine les combats longs : échange court et évite sa zone d’étourdissement.",
      niveaux1a5: "Pousse avec ton A. Ne reste pas dans sa zone gravitationnelle (Z).",
      dangers: [
        "Sa zone gravitationnelle (Z), qui étourdit si tu restes dedans.",
        "Son laser (E), qui touche plusieurs cibles.",
      ],
      fenetres: [
        "Quand son Z est en temps de recharge.",
        "Utilise ton charme quand il s’avance pour farmer.",
      ],
    },
    {
      adversaire: "Veigar",
      difficulte: 1,
      resume: "Il est lent et doit farmer : punis-le dès qu’il rate sa cage.",
      niveaux1a5: "Poke avec ton A quand il prend un sbire. Évite sa cage (E).",
      dangers: [
        "Sa cage (E), qui étourdit si tu touches le bord.",
        "Son ultime (R), très puissant quand tu as peu de PV.",
      ],
      fenetres: [
        "Quand sa cage est en temps de recharge.",
        "Ton ultime te permet de sortir de la cage avant qu’elle se ferme.",
      ],
    },
    {
      adversaire: "Talon",
      difficulte: 2,
      resume: "Il roam beaucoup : préviens ton équipe et pousse ta vague.",
      niveaux1a5: "Farme avec ton A. Charme-le quand il saute vers toi.",
      dangers: [
        "Son burst rapide au niveau 6.",
        "Ses roams vers les autres voies.",
      ],
      fenetres: [
        "Quand il s’approche pour échanger : charme-le.",
        "Quand il part en roam, signale-le et pousse ta vague.",
      ],
      objets: "Sablier de Zhonya ou Voile de la banshee contre son burst.",
    },
    {
      adversaire: "Orianna",
      difficulte: 2,
      resume: "Elle pousse et poke très bien : farme proprement et attends ton niveau 6.",
      niveaux1a5: "Pousse avec ton A et évite sa balle. Ne t’avance pas quand sa balle est juste devant toi.",
      dangers: [
        "Sa zone de dissonance (Z), qui te ralentit.",
        "Son ultime (R), qui t’attire vers la balle.",
      ],
      fenetres: [
        "Quand elle a placé sa balle loin d’elle.",
        "Au niveau 6, approche-toi avec ton R et charme-la.",
      ],
    },
    {
      adversaire: "LeBlanc",
      difficulte: 2,
      resume: "Elle te harcèle avec sa ruée : charme-la avant qu’elle reparte.",
      niveaux1a5: "Farme avec ton A. Quand elle saute sur toi avec son Z, réponds tout de suite avec ton charme.",
      dangers: [
        "Sa ruée (Z), qui la ramène ensuite à sa position.",
        "Sa chaîne (E), qui t’immobilise si tu ne t’éloignes pas.",
      ],
      fenetres: [
        "Quand elle a utilisé son Z et sa réactivation : elle ne peut plus revenir en arrière.",
        "Charme-la quand elle revient à son point de départ.",
      ],
      objets: "Sablier de Zhonya contre son burst.",
    },
    {
      adversaire: "Akali",
      difficulte: 2,
      resume: "Ton charme l’arrête, mais pas pendant son voile : attends qu’elle sorte.",
      niveaux1a5: "Poke avec ton A quand elle prend un sbire. Ne gaspille pas ton charme dans son voile.",
      dangers: [
        "Son voile (Z), qui la rend invisible.",
        "Son shuriken (E), qui la ramène sur toi.",
        "Son ultime (R), deux ruées très puissantes.",
      ],
      fenetres: [
        "Quand elle sort de son voile : charme-la.",
        "Quand son voile est en temps de recharge.",
      ],
      objets: "Sablier de Zhonya pour éviter la deuxième ruée de son ultime.",
    },
    {
      adversaire: "Sylas",
      difficulte: 2,
      resume: "Il veut le combat long : poke de loin et ne reste pas au contact.",
      niveaux1a5: "Poke avec ton A. Évite sa chaîne (E) en restant derrière tes sbires.",
      dangers: [
        "Sa chaîne (E), qui t’attire vers lui.",
        "Son soin (Z), plus fort quand il a peu de PV.",
        "Son ultime (R), qui peut voler ton ultime.",
      ],
      fenetres: [
        "Quand sa chaîne est en temps de recharge.",
        "Charme-le quand il fonce sur toi avec son premier E.",
      ],
    },
    {
      adversaire: "Fizz",
      difficulte: 2,
      resume: "Il esquive ton charme avec son saut : attends qu’il l’utilise.",
      niveaux1a5: "Tu gagnes les premiers niveaux : poke-le avec ton A quand il s’approche des sbires.",
      dangers: [
        "Son saut (E), qui le rend intouchable.",
        "Son ultime (R), un requin qui fait très mal au niveau 6.",
      ],
      fenetres: [
        "Quand son E est utilisé : charme-le, il ne peut plus esquiver.",
        "Esquive son requin avec ton R, puis riposte.",
      ],
      objets: "Sablier de Zhonya contre son ultime.",
    },
    {
      adversaire: "Yone",
      difficulte: 2,
      resume: "Il est faible en début de partie : poke-le avant qu’il ait ses objets.",
      niveaux1a5: "Poke avec ton A. Recule quand sa troisième version de A est prête.",
      dangers: [
        "Sa troisième version de A, qui fonce et projette en l’air.",
        "Son ultime (R), qui te rejoint de loin.",
      ],
      fenetres: [
        "Quand il revient à son corps après son E : charme-le à cet endroit.",
        "Quand sa troisième version de A est utilisée.",
      ],
    },
  ],
  erreursFrequentes: [
    "Lancer le charme à travers les sbires : il sera bloqué.",
    "Utiliser les trois ruées du R pour attaquer, sans en garder pour fuir.",
    "Gaspiller tout son mana en début de partie.",
    "Rester en voie sans aider l’équipe après le niveau 6.",
    "Mal se placer en combat d’équipe : trop près des ennemis.",
  ],
  exercices: [
    "Outil d’entraînement, 10 min : touche le mannequin avec l’aller et le retour de ton A 20 fois.",
    "Outil d’entraînement, 5 min : réussis 10 fois le combo E > Saut éclair.",
    "En partie, sur 3 parties : compte tes charmes lancés et tes charmes réussis. Objectif : toucher au moins 1 charme sur 2.",
  ],
}
