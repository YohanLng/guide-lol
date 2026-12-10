import type { Champion } from '../types'

export const yone: Champion = {
  id: "yone",
  nom: "Yone",
  titre: "L’inoublié",
  role: "Combattant / Assassin AD",
  couleur: "#c2414f",
  difficulte: 3,
  pitch:
    "Yone frappe vite, mélange dégâts physiques et magiques, et peut sortir de son corps pour plonger puis revenir en sécurité. Il est exigeant, mais chaque partie t’apprend à mieux gérer tes échanges.",
  forces: [
    "Dégâts mixtes : les adversaires ont du mal à s’en protéger.",
    "Son E lui permet d’engager puis de revenir à son point de départ.",
    "Très fort en fin de partie avec ses objets de coups critiques.",
    "Son ultime peut lancer un combat d’équipe sur plusieurs ennemis.",
  ],
  faiblesses: [
    "Faible en début de partie face aux mages qui le pokent.",
    "Dépend beaucoup de ses objets : il doit bien farmer.",
    "Vulnérable aux contrôles : immobilisé, il ne peut plus rien faire.",
    "Son retour du E est prévisible : les adversaires peuvent l’attendre à son point de départ.",
  ],
  sorts: [
    {
      touche: "P",
      nom: "Voie du chasseur",
      resume: "Yone a plus de chances de coup critique. Une attaque de base sur deux inflige des dégâts magiques.",
      conseil: "Tes dégâts restent efficaces même contre un adversaire qui achète de l’armure.",
    },
    {
      touche: "A",
      nom: "Acier mortel",
      resume: "Coup d’estoc en ligne. Après deux touches, la troisième version fonce en avant et projette les ennemis en l’air.",
      conseil: "Charge ton A sur les sbires, puis garde la troisième version pour engager ou t’échapper.",
    },
    {
      touche: "Z",
      nom: "Fendoir spirituel",
      resume: "Taillade en cône devant toi qui inflige des dégâts et te donne un bouclier si tu touches un champion.",
      conseil: "Utilise-le au milieu d’un échange pour encaisser la riposte grâce au bouclier.",
    },
    {
      touche: "E",
      nom: "Libération spirituelle",
      resume: "Yone quitte son corps et avance sous forme d’esprit. À la fin, il revient à son corps et inflige une partie des dégâts qu’il a infligés pendant l’effet.",
      conseil: "Avant d’engager, repère où se trouve ton corps : c’est là que tu reviendras. Tu peux réactiver le sort pour revenir plus tôt.",
    },
    {
      touche: "R",
      nom: "Destin scellé",
      resume: "Yone fonce en ligne, frappe tous les ennemis sur son passage et les attire vers son point d’arrivée en les projetant en l’air.",
      conseil: "Vise plusieurs ennemis alignés, ou un carry isolé. Enchaîne immédiatement avec ton combo.",
    },
  ],
  ordreCompetences: "R > A > E > Z (A au niveau 1, puis Z et E)",
  sortsInvocateur: ["Saut éclair", "Téléportation"],
  runes: [
    {
      nom: "Conquérant (standard)",
      principale: "Précision",
      cle: "Conquérant",
      lignes: ["Triomphe", "Légende : alacrité", "Dernier rempart"],
      secondaire: "Volonté",
      lignesSecondaires: ["Second souffle", "Surcroissance"],
      fragments: ["Vitesse d’attaque", "Force adaptative", "PV croissants"],
      pourquoi:
        "Tes échanges durent longtemps et frappent souvent : Conquérant se charge vite. Second souffle t’aide à rester en voie contre le poke.",
    },
    {
      nom: "Rythme mortel (contre équipe tanky)",
      principale: "Précision",
      cle: "Rythme mortel",
      lignes: ["Triomphe", "Légende : alacrité", "Coup de grâce"],
      secondaire: "Domination",
      lignesSecondaires: ["Goût du sang", "Chasseur de trésors"],
      fragments: ["Vitesse d’attaque", "Force adaptative", "PV croissants"],
      pourquoi:
        "Utile quand les combats sont longs et que tu frappes beaucoup de cibles résistantes.",
    },
  ],
  builds: [
    {
      nom: "Standard",
      quand: "La plupart des parties : coups critiques pour un maximum de dégâts.",
      objetsDepart: ["lame-doran", "potion"],
      objetsCoeur: ["shiv-statikk", "lame-infinie", "lame-navori"],
      bottes: "jambieres-berserker",
      situationnels: ["danse-de-la-mort", "ange-gardien", "arc-bouclier", "rappel-mortel"],
    },
    {
      nom: "Contre équipe tanky ou très offensive",
      quand: "Quand l’adversaire a beaucoup de PV, ou quand tu meurs trop vite face aux assassins.",
      objetsDepart: ["bouclier-doran", "potion"],
      objetsCoeur: ["lame-ruinee", "terminus", "danse-de-la-mort"],
      bottes: "bottes-acier",
      situationnels: ["sterak", "ange-gardien", "soif-de-sang", "rappel-mortel"],
    },
  ],
  combos: [
    {
      nom: "Échange simple",
      touches: "A > attaque de base > Z",
      quand: "En début de partie, quand l’adversaire s’approche pour prendre un sbire.",
      difficulte: 1,
    },
    {
      nom: "Engagement avec retour",
      touches: "E > A (troisième version) > Z > attaques > E",
      quand: "Quand ton A est chargé : tu engages, frappes, puis reviens en sécurité.",
      difficulte: 2,
    },
    {
      nom: "Combo complet",
      touches: "E > R > A > Z > attaques",
      quand: "À partir du niveau 6, pour tuer une cible ou lancer un combat d’équipe.",
      difficulte: 2,
    },
    {
      nom: "A + Saut éclair",
      touches: "A (troisième version) > Saut éclair pendant la ruée",
      quand: "Pour surprendre un adversaire hors de portée avec une projection en l’air. Demande de l’entraînement.",
      difficulte: 3,
    },
  ],
  phases: [
    {
      phase: "Début de partie",
      objectif: "Farmer un maximum et éviter de perdre trop de PV avant tes premiers objets.",
      conseils: [
        "Charge ton A sur les sbires pour avoir la troisième version prête.",
        "N’engage pas sans ta troisième version de A ou ton E.",
        "Contre un mage à distance, farme sous la tour plutôt que de prendre des risques.",
        "Ta Téléportation te permet de revenir vite en voie après un retour à la base.",
      ],
    },
    {
      phase: "Milieu de partie",
      objectif: "Finir tes objets de cœur et aider ton équipe sur les objectifs.",
      conseils: [
        "Pousse ta vague avant de rejoindre un dragon ou un combat.",
        "Utilise ton E pour attaquer depuis le brouillard, puis reviens.",
        "Si tu es en avance, pousse une voie latérale avec prudence.",
        "Ne plonge pas seul quand les ennemis ont leurs contrôles prêts.",
      ],
    },
    {
      phase: "Fin de partie",
      objectif: "Placer un bon ultime et frapper les carrys adverses.",
      conseils: [
        "Attends que le tank adverse engage avant d’entrer.",
        "Vise un ultime qui touche plusieurs ennemis ou le carry principal.",
        "Après ton E, garde en tête que ton corps reste vulnérable.",
        "Achète un objet défensif si tu meurs avant de pouvoir frapper.",
      ],
    },
  ],
  matchups: [
    {
      adversaire: "Yasuo",
      difficulte: 2,
      resume: "Ton frère : duel d’escrimeurs où celui qui charge sa troisième frappe en premier gagne l’échange.",
      niveaux1a5: "Charge ton A sur les sbires et surveille le sien. Évite d’échanger quand il a sa tornade prête.",
      dangers: [
        "Sa tornade (troisième A), qui projette en l’air.",
        "Son mur de vent (Z), qui bloque les projectiles de ton équipe.",
        "Son ultime (R) après n’importe quelle projection en l’air.",
      ],
      fenetres: [
        "Quand il vient d’utiliser sa tornade.",
        "Quand son bouclier passif est tombé.",
      ],
    },
    {
      adversaire: "Zed",
      difficulte: 2,
      resume: "Il te poke avec ses shurikens, mais tu gagnes les échanges longs.",
      niveaux1a5: "Reste à l’abri derrière tes sbires. Engage quand son ombre (Z) est utilisée.",
      dangers: [
        "Son ombre (Z), qui lui permet d’échanger puis de repartir.",
        "Son ultime (R), qui marque sa cible et peut te tuer d’un coup.",
      ],
      fenetres: [
        "Quand son ombre est en temps de recharge.",
        "Quand il utilise son R sur toi : riposte avec ton Z (bouclier) et ton combo.",
      ],
      objets: "Ange gardien ou Danse de la mort si son burst te tue trop vite.",
    },
    {
      adversaire: "Malzahar",
      difficulte: 2,
      resume: "Il te bloque avec son ultime : ne plonge pas quand il l’a.",
      niveaux1a5: "Il pousse vite. Farme et retire son bouclier passif avec une attaque avant d’échanger.",
      dangers: [
        "Son ultime (R), qui t’immobilise totalement.",
        "Ses insectes, qui gênent ton farm.",
      ],
      fenetres: [
        "Quand son ultime est en temps de recharge.",
        "Quand son bouclier passif est tombé.",
      ],
      objets: "Sandales de Mercure si son équipe a beaucoup de contrôles.",
    },
    {
      adversaire: "Annie",
      difficulte: 2,
      resume: "Respecte son étourdissement chargé, puis punis-la.",
      niveaux1a5: "Regarde l’icône de son passif. Quand l’étourdissement est prêt, reste loin.",
      dangers: [
        "Son étourdissement chargé (passif).",
        "Son ultime (R), avec Tibbers qui étourdit si le passif est chargé.",
      ],
      fenetres: [
        "Juste après qu’elle a utilisé son étourdissement.",
        "Quand elle s’avance pour farmer sans étourdissement prêt.",
      ],
    },
    {
      adversaire: "Lux",
      difficulte: 2,
      resume: "Elle te poke de très loin : esquive sa racine et tu peux la tuer en un combo.",
      niveaux1a5: "Bouge sans cesse pour éviter sa racine (A). Farme et attends ton niveau 6.",
      dangers: [
        "Sa racine (A), qui t’immobilise.",
        "Son ultime (R), un laser à très longue portée.",
      ],
      fenetres: [
        "Quand elle a raté sa racine : engage avec ton E.",
        "Quand elle utilise son ultime pour farmer.",
      ],
    },
    {
      adversaire: "Akali",
      difficulte: 2,
      resume: "Elle se cache dans son voile : reste patient et frappe quand elle en sort.",
      niveaux1a5: "Échanges courts. Ne la poursuis pas dans son voile (Z) sans vision.",
      dangers: [
        "Son voile (Z), qui la rend invisible.",
        "Son double saut (E), qui la rapproche puis l’éloigne.",
      ],
      fenetres: [
        "Quand son voile est en temps de recharge.",
        "Utilise ton Z dans la zone du voile pour la toucher.",
      ],
      objets: "Balise de contrôle dans ta voie pour mieux la voir.",
    },
    {
      adversaire: "Syndra",
      difficulte: 3,
      resume: "Elle contrôle la distance : c’est un des matchups les plus durs pour toi.",
      niveaux1a5: "Farme prudemment et évite son étourdissement (E). Une projection en l’air de ton A peut l’empêcher d’agir.",
      dangers: [
        "Son étourdissement (E), qui t’arrête pendant ton E.",
        "Son ultime (R), très puissant au niveau 6.",
      ],
      fenetres: [
        "Quand son E est en temps de recharge.",
        "Quand elle s’avance pour farmer près de toi.",
      ],
    },
    {
      adversaire: "Orianna",
      difficulte: 2,
      resume: "Elle te poke de loin : farme, puis punis-la quand sa balle est loin d’elle.",
      niveaux1a5: "Reste derrière tes sbires. Charge ton A sur les sbires et engage quand sa balle est de l’autre côté.",
      dangers: [
        "Sa zone de dissonance (Z), qui te ralentit.",
        "Son ultime (R), qui t’attire et t’arrête en plein E.",
      ],
      fenetres: [
        "Quand elle a lancé sa balle loin pour farmer.",
        "Quand son ultime est en temps de recharge : ton ultime la touche facilement.",
      ],
    },
    {
      adversaire: "Viktor",
      difficulte: 2,
      resume: "Il te poke et t’étourdit, mais il ne peut pas fuir ta troisième version de A.",
      niveaux1a5: "Farme prudemment. Ne te bats jamais dans sa zone gravitationnelle (Z).",
      dangers: [
        "Sa zone gravitationnelle (Z), qui étourdit si tu restes dedans.",
        "Son laser (E), qui te poke derrière tes sbires.",
      ],
      fenetres: [
        "Quand sa zone est en temps de recharge.",
        "Quand ta troisième version de A est prête et qu’il s’avance pour farmer.",
      ],
    },
    {
      adversaire: "Sylas",
      difficulte: 2,
      resume: "Duel de combattants : il se soigne beaucoup, donc évite les échanges trop longs.",
      niveaux1a5: "Échanges courts avec A et Z. Garde ton E pour éviter son engagement avec sa chaîne.",
      dangers: [
        "Sa chaîne (E), qui t’attire vers lui.",
        "Son soin (Z), très fort quand il a peu de PV.",
        "Son ultime (R), qui peut voler ton ultime.",
      ],
      fenetres: [
        "Quand sa chaîne est en temps de recharge.",
        "Quand son soin vient d’être utilisé : c’est le moment de le finir.",
      ],
      objets: "Lame du roi déchu si les combats durent souvent longtemps.",
    },
    {
      adversaire: "Galio",
      difficulte: 2,
      resume: "Il résiste à tes dégâts magiques et te provoque : ne force pas le kill en voie.",
      niveaux1a5: "Farme et pousse. Ne reste pas au contact quand il charge sa provocation (Z).",
      dangers: [
        "Sa provocation (Z), qui t’attire vers lui.",
        "Son ultime (R), qui lui permet de rejoindre une autre voie.",
      ],
      fenetres: [
        "Quand il part aider une autre voie : pousse ta vague ou va prendre un objectif.",
        "En fin de partie, ignore-le et vise ses alliés fragiles.",
      ],
    },
    {
      adversaire: "Vex",
      difficulte: 3,
      resume: "Ses sorts punissent tes ruées : c’est un des matchups les plus durs pour toi.",
      niveaux1a5: "Farme sous ta tour si besoin. Ne fonce pas sur elle quand son passif est chargé : tu seras apeuré.",
      dangers: [
        "Son passif chargé, qui t’apeure avec son prochain sort.",
        "Tes ruées (A, E, R) te marquent : son prochain sort te fait plus mal et t’apeure.",
        "Son bouclier (Z), qui l’aide à survivre à ton engagement.",
      ],
      fenetres: [
        "Juste après qu’elle a utilisé son passif chargé.",
        "Quand son Z est en temps de recharge.",
      ],
      objets: "Sandales de Mercure pour réduire la durée de sa peur.",
    },
    {
      adversaire: "Diana",
      difficulte: 2,
      resume: "Elle plonge sur toi après avoir touché son croissant : évite-le et tu gagnes.",
      niveaux1a5: "Bouge pour éviter son croissant (A). Échange quand elle l’a raté.",
      dangers: [
        "Son croissant (A), qui marque et lui permet de plonger deux fois.",
        "Son ultime (R), qui t’attire vers elle.",
      ],
      fenetres: [
        "Quand elle a raté son croissant.",
        "Quand son bouclier d’orbes (Z) est tombé.",
      ],
    },
  ],
  erreursFrequentes: [
    "Gaspiller la troisième version du A sur les sbires au lieu de la garder pour engager.",
    "Engager avec E sans penser au retour : l’adversaire t’attend à ton corps.",
    "Plonger sous la tour au niveau 3 sans dégâts suffisants.",
    "Rater l’ultime en le lançant sur une cible qui bouge beaucoup.",
    "Oublier de farmer : Yone dépend de ses objets.",
  ],
  exercices: [
    "Outil d’entraînement, 10 min : charge ton A sur les mannequins puis enchaîne E > R > A > Z, 20 fois sans erreur.",
    "Outil d’entraînement, 5 min : réussis 10 fois l’enchaînement A (troisième version) + Saut éclair pendant la ruée.",
    "En partie, sur 3 parties : atteins 60 CS à 10 minutes, puis vise 70.",
  ],
}
