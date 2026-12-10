import type { Champion } from '../types'

export const fizz: Champion = {
  id: "fizz",
  nom: "Fizz",
  titre: "L’escroc des mers",
  role: "Assassin AP",
  couleur: "#2bb3c0",
  difficulte: 2,
  pitch:
    "Fizz bondit sur sa cible, la fait exploser et disparaît avant la riposte. Son saut sur le trident te permet d’esquiver les gros sorts adverses : c’est le champion idéal pour apprendre le timing.",
  forces: [
    "Esquive des sorts grâce à son saut (E), pendant lequel il est intouchable.",
    "Énorme burst sur une cible isolée à partir du niveau 6.",
    "Très bon pour punir les mages immobiles et fragiles.",
    "Très efficace en roam grâce à sa mobilité.",
  ],
  faiblesses: [
    "Portée courte : il subit le poke des mages en début de partie.",
    "Une fois son E utilisé, il n’a plus d’échappatoire.",
    "Faible contre les contrôles en zone et les champions qui le ralentissent.",
    "Perd de l’intérêt si la partie traîne et que l’équipe adverse reste groupée.",
  ],
  sorts: [
    {
      touche: "P",
      nom: "Combattant agile",
      resume: "Fizz traverse les unités et subit un peu moins de dégâts.",
      conseil: "Ce passif t’aide à tenir en voie et te permet de traverser les sbires pour coller ou fuir ta cible.",
    },
    {
      touche: "A",
      nom: "Frappe de l’oursin",
      resume: "Fizz traverse sa cible en lui infligeant des dégâts et applique les effets à l’impact.",
      conseil: "C’est ton moyen de coller la cible. Garde-le pour engager ou pour traverser un sbire et t’enfuir.",
    },
    {
      touche: "Z",
      nom: "Trident marin",
      resume: "Tes attaques font saigner la cible. À l’activation, ta prochaine attaque est renforcée.",
      conseil: "Active-le juste avant une attaque de base pour un échange court, ou pour achever un sbire canon.",
    },
    {
      touche: "E",
      nom: "Joueur / Filou",
      resume: "Fizz saute sur son trident et devient intouchable un court instant, puis retombe en infligeant des dégâts. Il peut réactiver pour se déplacer à nouveau.",
      conseil: "C’est ton sort le plus précieux. Utilise-le pour esquiver un sort clé adverse, pas juste pour faire des dégâts.",
    },
    {
      touche: "R",
      nom: "Pêche au gros",
      resume: "Fizz lance un poisson qui s’accroche au premier champion touché (ou tombe au sol). Après un délai, un requin surgit et projette les ennemis en l’air.",
      conseil: "Plus le poisson voyage loin, plus le requin est gros. Lance-le de loin sur une cible qui ne peut pas l’esquiver.",
    },
  ],
  ordreCompetences: "R > E > Z > A (niveaux 1 à 3 : un point dans chaque sort)",
  sortsInvocateur: ["Saut éclair", "Embrasement"],
  runes: [
    {
      nom: "Électrocution (standard)",
      principale: "Domination",
      cle: "Électrocution",
      lignes: ["Impact soudain", "Collection de globes oculaires", "Chasseur ultime"],
      secondaire: "Sorcellerie",
      lignesSecondaires: ["Bande de mana", "Transcendance"],
      fragments: ["Force adaptative", "Force adaptative", "PV croissants"],
      pourquoi:
        "Ton combo touche la cible trois fois très vite : Électrocution se déclenche dès la troisième touche (elle a ensuite un temps de recharge). Impact soudain renforce tes dégâts juste après ton saut.",
    },
  ],
  builds: [
    {
      nom: "Standard",
      quand: "La plupart des parties, quand tu veux tuer les carrys fragiles.",
      objetsDepart: ["anneau-doran", "potion"],
      objetsCoeur: ["fleau-liche", "flamme-ombre", "sablier-zhonya"],
      bottes: "bottes-sorcier",
      situationnels: ["coiffe-rabadon", "baton-vide", "voile-banshee"],
    },
    {
      nom: "Contre assassins ou forte pression",
      quand: "Quand l’équipe adverse a beaucoup de burst ou de contrôles et que tu meurs trop vite.",
      objetsDepart: ["anneau-doran", "potion"],
      objetsCoeur: ["fleau-liche", "sablier-zhonya", "voile-banshee"],
      bottes: "sandales-mercure",
      situationnels: ["flamme-ombre", "coiffe-rabadon", "baton-vide"],
    },
  ],
  combos: [
    {
      nom: "Échange court",
      touches: "Z > attaque de base > A",
      quand: "En début de partie, quand l’adversaire vient de rater un sort ou de prendre un sbire.",
      difficulte: 1,
    },
    {
      nom: "Combo complet",
      touches: "R > A > Z (attaque) > E",
      quand: "À partir du niveau 6, sur une cible à portée de ton R et sans échappatoire.",
      difficulte: 2,
    },
    {
      nom: "Esquive puis punition",
      touches: "E (esquive le sort) > A > Z (attaque)",
      quand: "Quand l’adversaire lance son sort principal sur toi : tu l’esquives et tu ripostes.",
      difficulte: 2,
    },
    {
      nom: "Requin à longue portée",
      touches: "Saut éclair > R > E > A > Z",
      quand: "Pour surprendre une cible hors de portée. Ne le tente que si tu es sûr du kill.",
      difficulte: 3,
    },
  ],
  phases: [
    {
      phase: "Début de partie",
      objectif: "Survivre au poke, farmer proprement et atteindre le niveau 6 en bonne santé.",
      conseils: [
        "Farme avec ton Z et tes attaques de base, ne lance pas tes sorts dans le vide.",
        "Garde ton E pour esquiver ou t’enfuir, pas pour farmer.",
        "Échange court quand l’adversaire gaspille son sort principal, puis recule.",
        "Achète une potion de plus si l’adversaire te poke beaucoup.",
      ],
    },
    {
      phase: "Milieu de partie",
      objectif: "Utiliser ton pic de puissance du niveau 6 pour tuer et roamer sur les voies voisines.",
      conseils: [
        "Après avoir poussé ta vague, va aider bot ou top avec ton R prêt.",
        "Cherche les cibles isolées dans la jungle, surtout les mages et les tireurs.",
        "Avant d’entrer, vérifie que ton E est disponible pour ressortir.",
        "Rentre acheter ton premier objet complet dès que tu as l’or.",
      ],
    },
    {
      phase: "Fin de partie",
      objectif: "Tuer le carry adverse au bon moment sans mourir en premier.",
      conseils: [
        "Ne lance pas le combat : attends que les contrôles adverses soient utilisés.",
        "Vise le tireur ou le mage principal, pas le tank devant.",
        "Le requin peut aussi ouvrir un combat sur un groupe : vise le milieu de l’équipe.",
        "Si tu n’as pas de cible, reste caché dans le brouillard et attends.",
      ],
    },
  ],
  matchups: [
    {
      adversaire: "Zed",
      difficulte: 2,
      resume: "Duel d’assassins : celui qui garde son sort d’esquive gagne.",
      niveaux1a5: "Farme avec prudence et évite de prendre trop de shurikens. Échange seulement quand son ombre (Z) est utilisée.",
      dangers: [
        "Son ombre (Z), qui lui permet de te rejoindre ou de s’enfuir.",
        "Son ultime (R), qui le rend intouchable et marque sa cible.",
        "Son poke répété avec les shurikens (A).",
      ],
      fenetres: [
        "Juste après qu’il a utilisé son ombre (Z) pour farmer ou échanger.",
        "Quand il utilise son R sur toi : riposte avec ton combo complet.",
      ],
      objets: "Sablier de Zhonya plus tôt si son R te tue à coup sûr.",
    },
    {
      adversaire: "Syndra",
      difficulte: 2,
      resume: "Elle te poke de loin, mais une fois au corps à corps, elle ne peut pas fuir.",
      niveaux1a5: "Reste derrière tes sbires et farme. Ne t’approche pas sans raison : elle gagne les échanges à distance.",
      dangers: [
        "Son étourdissement (E), qui repousse ses sphères vers toi.",
        "Son ultime (R), très puissant quand beaucoup de sphères sont posées.",
      ],
      fenetres: [
        "Quand elle a raté son E : saute sur elle.",
        "Au niveau 6 si tu as de quoi esquiver son E avec ton E.",
      ],
    },
    {
      adversaire: "Katarina",
      difficulte: 2,
      resume: "Elle et toi misez tous deux sur le burst : coupe son ultime et tu gagnes le duel.",
      niveaux1a5: "Évite de te tenir sur ses dagues au sol. Échange quand elle saute dans ta vague.",
      dangers: [
        "Ses dagues au sol, qui infligent de gros dégâts quand elle les ramasse.",
        "Son ultime (R), qui touche tout autour d’elle.",
      ],
      fenetres: [
        "Quand elle lance son R : ton requin peut l’interrompre en la projetant.",
        "Après son saut (E), si aucune dague n’est au sol près d’elle, elle a peu de moyens de fuir.",
      ],
    },
    {
      adversaire: "Malzahar",
      difficulte: 2,
      resume: "Il garde la voie de loin et peut te mettre sous suppression avec son ultime.",
      niveaux1a5: "Farme tranquillement : il pousse vite. Retire son bouclier passif avec une attaque avant d’engager.",
      dangers: [
        "Son ultime (R), qui t’immobilise totalement.",
        "Son bouclier passif, qui réduit les dégâts du premier sort reçu.",
      ],
      fenetres: [
        "Quand son bouclier passif est tombé.",
        "Quand son R est en temps de recharge.",
      ],
      objets: "Sandales de Mercure contre son équipe si elle a beaucoup de contrôles.",
    },
    {
      adversaire: "Annie",
      difficulte: 2,
      resume: "Surveille son étourdissement : quand il est chargé, ne t’approche pas.",
      niveaux1a5: "Regarde l’icône de son passif. Quand elle est prête à étourdir, garde tes distances. Quand elle vient de l’utiliser, échange.",
      dangers: [
        "Son étourdissement chargé (passif), qui part avec n’importe quel sort.",
        "Son ultime (R), qui invoque Tibbers et étourdit si le passif est chargé.",
      ],
      fenetres: [
        "Juste après qu’elle a utilisé son étourdissement.",
        "Esquive son ultime avec ton E, puis riposte.",
      ],
    },
    {
      adversaire: "Galio",
      difficulte: 2,
      resume: "Il résiste bien à la magie : ne cherche pas le kill solo, joue sur la carte.",
      niveaux1a5: "Farme et pousse. Il ne te tuera pas facilement, mais tu ne le tueras pas non plus.",
      dangers: [
        "Sa provocation (Z), qui t’attire vers lui.",
        "Son ultime (R), qui lui permet de rejoindre un combat de loin.",
      ],
      fenetres: [
        "Quand il part aider une autre voie : pousse ta vague ou suis-le.",
        "Plus tard dans la partie, ignore-le et vise ses alliés fragiles.",
      ],
      objets: "Bâton du vide si tu dois vraiment le tuer.",
    },
    {
      adversaire: "Veigar",
      difficulte: 1,
      resume: "Il est lent et fragile : tu peux le punir dès qu’il rate sa cage.",
      niveaux1a5: "Il cherche à farmer pour grandir. Coupe-lui le farm avec des échanges courts.",
      dangers: [
        "Sa cage (E), qui étourdit si tu touches le bord.",
        "Son ultime (R), qui frappe très fort quand tu as peu de PV.",
      ],
      fenetres: [
        "Quand sa cage est en temps de recharge.",
        "Utilise ton E pour sortir de la zone de la cage avant qu’elle se ferme.",
      ],
    },
    {
      adversaire: "Orianna",
      difficulte: 2,
      resume: "Elle te poke avec sa balle, mais elle est fragile et lente une fois que tu es sur elle.",
      niveaux1a5: "Farme derrière tes sbires et ne reste pas près de sa balle. Échange quand elle a lancé sa balle loin d’elle.",
      dangers: [
        "Sa zone de dissonance (Z), qui te ralentit et l’accélère.",
        "Son bouclier (E), qui envoie la balle sur elle ou un allié.",
        "Son ultime (R), qui attire tous les ennemis autour de la balle.",
      ],
      fenetres: [
        "Quand sa balle est loin d’elle : saute sur elle avec ton A.",
        "Garde ton E pour esquiver son ultime, puis lance ton combo.",
      ],
    },
    {
      adversaire: "Viktor",
      difficulte: 2,
      resume: "Il gagne de loin, mais il n’a presque pas de fuite : à toi le niveau 6.",
      niveaux1a5: "Farme prudemment, il te poke avec son laser. Ne reste jamais dans sa zone gravitationnelle.",
      dangers: [
        "Sa zone gravitationnelle (Z), qui étourdit si tu restes dedans.",
        "Son laser (E), qui te touche même derrière tes sbires.",
      ],
      fenetres: [
        "Quand il a posé sa zone ailleurs : il ne peut plus t’arrêter.",
        "Au niveau 6 : requin, puis A et E pour sortir de sa zone si besoin.",
      ],
    },
    {
      adversaire: "Lux",
      difficulte: 1,
      resume: "Elle est fragile et sans fuite : esquive sa racine et elle meurt.",
      niveaux1a5: "Bouge sans cesse pour éviter sa racine (A). Prends son poke avec patience, ton tour vient au niveau 6.",
      dangers: [
        "Sa racine (A), qui t’immobilise pendant son combo.",
        "Son bouclier (Z), qui absorbe une partie de ton burst.",
      ],
      fenetres: [
        "Quand elle a raté sa racine : saute sur elle.",
        "Quand elle a utilisé son ultime pour farmer ou aider une autre voie.",
      ],
    },
    {
      adversaire: "Akali",
      difficulte: 3,
      resume: "Elle te bat souvent au corps à corps : joue la sécurité et laisse-la venir.",
      niveaux1a5: "Farme sans prendre de risques. Ne la suis pas dans son voile : tu ne peux pas la cibler avec ton A.",
      dangers: [
        "Son voile (Z), qui la rend invisible : tu ne peux plus la cibler directement.",
        "Son anneau passif, qui renforce son attaque suivante.",
        "Son ultime (R), deux ruées qui achèvent les cibles blessées.",
      ],
      fenetres: [
        "Quand elle a utilisé son voile : elle est visible et sans protection.",
        "Garde ton E pour esquiver la deuxième ruée de son ultime.",
      ],
      objets: "Sablier de Zhonya tôt si son ultime te tue.",
    },
    {
      adversaire: "Sylas",
      difficulte: 2,
      resume: "Il se soigne en combat long : frappe vite et repars, ne reste pas au contact.",
      niveaux1a5: "Échanges courts uniquement. Évite sa chaîne (E) en restant derrière tes sbires.",
      dangers: [
        "Sa chaîne (E), qui t’attire et t’étourdit.",
        "Son soin (Z), plus fort quand il a peu de PV.",
        "Son ultime (R), qui peut te voler ton requin.",
      ],
      fenetres: [
        "Quand sa chaîne est en temps de recharge.",
        "Après ton combo, recule avec E pour éviter sa riposte et son soin.",
      ],
      objets: "Fléau de liche et Sablier de Zhonya restent les bons choix.",
    },
    {
      adversaire: "LeBlanc",
      difficulte: 2,
      resume: "Elle frappe vite et repart à sa position : ne la poursuis pas à l’aveugle.",
      niveaux1a5: "Elle gagne les échanges courts. Farme et évite sa chaîne (E) qui t’immobilise si tu restes près d’elle.",
      dangers: [
        "Sa ruée (Z), qui la rapproche puis la ramène en sécurité.",
        "Sa chaîne (E), qui t’immobilise si tu ne t’éloignes pas vite.",
      ],
      fenetres: [
        "Quand elle a utilisé son Z et sa réactivation pour échanger : elle ne peut plus revenir en arrière.",
        "Utilise ton E pour casser la chaîne avant qu’elle t’immobilise.",
      ],
    },
  ],
  erreursFrequentes: [
    "Utiliser le E pour farmer ou pour faire des dégâts, puis ne plus pouvoir esquiver.",
    "Sauter sur un tank ou sur toute l’équipe au lieu du carry isolé.",
    "Lancer le R de trop près : le requin reste petit.",
    "Forcer les échanges aux niveaux 1 à 5 contre un mage qui te poke.",
    "Oublier de regarder la minimap avant de roamer ou de plonger sous la tour.",
  ],
  exercices: [
    "Outil d’entraînement, 10 min : réussis 20 fois de suite le combo R > A > Z > E sur un mannequin, sans erreur de touche.",
    "Outil d’entraînement, 5 min : lance ton R à portée maximale 10 fois et touche le mannequin au moins 8 fois.",
    "En partie, sur 3 parties : note combien de fois ton E esquive un vrai sort adverse. Objectif : au moins 3 esquives par partie.",
  ],
}
