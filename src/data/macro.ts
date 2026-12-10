import type { ScenarioMacro } from './types'

// Scénarios de décision vus depuis le mid. Une seule bonne réponse par scénario.

export const scenarios: ScenarioMacro[] = [
  {
    id: "drake-vague-crash",
    titre: "Dragon dans 40 secondes",
    situation: "Ta vague va crasher sous la tour adverse. Le dragon apparaît dans 40 secondes. Ton jungler est côté bot. Le mid adverse est bas en mana.",
    question: "Que fais-tu ?",
    options: [
      {
        texte: "Je finis de pousser, puis je descends vers le dragon avec une ward.",
        correct: true,
        explication: "Ta vague poussée te donne la priorité : le mid adverse doit rester farmer. Tu arrives en avance et tu prépares la vision."
      },
      {
        texte: "Je rentre à la base tout de suite pour acheter.",
        correct: false,
        explication: "Rentrer après le crash est souvent bien, mais ici l'objectif arrive trop vite. Tu risques d'arriver en retard au combat."
      },
      {
        texte: "Je reste en voie pour farmer la vague suivante.",
        correct: false,
        explication: "Ton jungler et ton bot se battront à un de moins. Le farm d'une vague vaut moins qu'un dragon."
      },
      {
        texte: "Je pars au dragon sans finir la vague.",
        correct: false,
        explication: "Sans vague poussée, le mid adverse peut te suivre avant toi ou prendre tes sbires sous ta tour. Pousse d'abord."
      }
    ],
    aRetenir: "Vague poussée = droit de bouger. Pousse, puis rejoins l'objectif en avance."
  },
  {
    id: "jungler-invisible",
    titre: "Le jungler adverse a disparu",
    situation: "Il est 4 minutes. Le jungler adverse a été vu en haut de la carte il y a 30 secondes. Ta vague est au milieu de la voie, tu n'as pas de ward.",
    question: "Comment joues-tu les prochaines secondes ?",
    options: [
      {
        texte: "J'attaque mon adversaire, il est seul.",
        correct: false,
        explication: "Tu ne sais pas s'il est seul. Le jungler a eu le temps de venir vers le mid."
      },
      {
        texte: "Je farme près de mes sbires et je pose une ward côté top de la rivière.",
        correct: true,
        explication: "Le jungler vient du haut : c'est ce côté qu'il faut couvrir. Tu continues à farmer sans t'avancer."
      },
      {
        texte: "Je rentre à la base par précaution.",
        correct: false,
        explication: "Tu perdrais ta vague pour un danger que tu peux surveiller avec une ward."
      }
    ],
    aRetenir: "Jungler adverse invisible = prudence + vision du côté d'où il vient."
  },
  {
    id: "mid-adverse-roam",
    titre: "Ton adversaire quitte la voie",
    situation: "Ton adversaire de voie vient de partir vers le bot. Ta vague et la sienne se rencontrent au milieu.",
    question: "Quelle est la meilleure réaction ?",
    options: [
      {
        texte: "Je ping le bot, puis je pousse vite ma vague sur sa tour.",
        correct: true,
        explication: "Le bot est prévenu. Toi, tu gagnes du farm et tu peux prendre des dégâts sur la tour pendant son absence."
      },
      {
        texte: "Je le suis immédiatement sans toucher à ma vague.",
        correct: false,
        explication: "Tu arriveras après lui et ta vague mourra sous ta tour. Tu perds sur les deux tableaux."
      },
      {
        texte: "Je ne fais rien de spécial, je continue à farmer.",
        correct: false,
        explication: "Sans ping, ton bot peut se faire surprendre. Prévenir ne coûte rien."
      },
      {
        texte: "Je vais au top pour équilibrer.",
        correct: false,
        explication: "Aller à l'opposé ne protège pas ton bot et laisse ta voie vide."
      }
    ],
    aRetenir: "Adversaire parti : ping d'abord, puis pousse ou suis selon ta vague."
  },
  {
    id: "recall-vague-vers-moi",
    titre: "Bas en vie, vague qui arrive",
    situation: "Tu as peu de vie. Une grosse vague adverse avance vers ta tour. Ton adversaire a presque toute sa vie.",
    question: "Que fais-tu ?",
    options: [
      {
        texte: "Je reste pour défendre la vague sous ma tour.",
        correct: false,
        explication: "Avec si peu de vie, un seul sort adverse peut te tuer. Une mort coûte plus que la vague."
      },
      {
        texte: "Je rentre maintenant et j'accepte de perdre une partie de la vague.",
        correct: true,
        explication: "Ta tour tuera une partie des sbires. Tu perds un peu d'or mais tu reviens plein de vie."
      },
      {
        texte: "Je tente un all-in pour le surprendre.",
        correct: false,
        explication: "Il a l'avantage de vie. C'est le genre de mort évitable à noter dans ton journal."
      }
    ],
    aRetenir: "Une vague perdue coûte moins cher qu'une mort."
  },
  {
    id: "larves-priorite",
    titre: "Les larves du Néant",
    situation: "Début de partie. Ton jungler ping les larves côté top. Ta vague est sous ta tour, le mid adverse a la priorité.",
    question: "Que fais-tu ?",
    options: [
      {
        texte: "J'y vais tout de suite pour aider.",
        correct: false,
        explication: "Le mid adverse a la priorité : il arrivera avant toi et tu laisses ta vague mourir."
      },
      {
        texte: "Je préviens mon jungler que je n'ai pas la priorité et je farme.",
        correct: true,
        explication: "Ton jungler peut décider seul en connaissant la situation. Tu évites un combat perdu d'avance."
      },
      {
        texte: "Je vais au dragon à la place.",
        correct: false,
        explication: "Seul et sans priorité, tu ne prendras pas le dragon et tu t'exposes."
      }
    ],
    aRetenir: "Pas de priorité = communique et reste. Ne rejoins pas un objectif en retard."
  },
  {
    id: "carapateur-debut",
    titre: "Le carapateur apparaît",
    situation: "Le carapateur apparaît dans la rivière. Les deux junglers vont se le disputer côté bot. Ta vague vient de crasher chez l'adversaire.",
    question: "Que fais-tu ?",
    options: [
      {
        texte: "Je descends vers la rivière côté bot pour soutenir mon jungler.",
        correct: true,
        explication: "Tu as la priorité grâce au crash. Ta présence donne l'avantage à ton jungler dans le duel."
      },
      {
        texte: "Je reste en voie au cas où.",
        correct: false,
        explication: "Ta vague est poussée, c'est le moment idéal pour bouger. Rester gâche ta priorité."
      },
      {
        texte: "Je vais voler le buff rouge adverse.",
        correct: false,
        explication: "Entrer seul dans la jungle adverse sans information est risqué, et ton jungler reste seul."
      }
    ],
    aRetenir: "Le crash t'achète du temps : utilise-le pour aider ton jungler en rivière."
  },
  {
    id: "plaques-tour",
    titre: "Ton adversaire est mort",
    situation: "Tu viens de tuer le mid adverse. Ta vague est pleine et proche de sa tour. Les plaques de tour sont encore là.",
    question: "Quelle est la meilleure option ?",
    options: [
      {
        texte: "Je rentre tout de suite pour dépenser mon or.",
        correct: false,
        explication: "Tu gaspilles le moment où il est absent. Tu peux gagner de l'or en plus avant de rentrer."
      },
      {
        texte: "Je pousse la vague et je frappe la tour pour prendre des plaques, puis je rentre.",
        correct: true,
        explication: "Les plaques donnent de l'or. Tu profites de son absence et tu rentres après le crash."
      },
      {
        texte: "Je vais en jungle adverse pour chasser son jungler.",
        correct: false,
        explication: "Tu ne sais pas où il est. Prends le gain sûr devant toi."
      }
    ],
    aRetenir: "Un kill se convertit : tour, plaques ou objectif, puis recall."
  },
  {
    id: "teleportation-bot",
    titre: "Un combat se prépare au bot",
    situation: "Tu as Téléportation. Ton bot se bat sous la tour adverse à 2 contre 3. Ta vague est au milieu de la voie.",
    question: "Que fais-tu ?",
    options: [
      {
        texte: "Je me téléporte dans le combat tout de suite.",
        correct: false,
        explication: "Ta vague mourra, et le combat est sous la tour adverse : tu arriveras peut-être trop tard pour le sauver."
      },
      {
        texte: "Je ping mon bot pour qu'il recule et je garde ma Téléportation.",
        correct: true,
        explication: "À 2 contre 3 sous leur tour, reculer est la bonne décision. Garder ton sort te laisse une option pour plus tard."
      },
      {
        texte: "Je marche vers le bot pour aider.",
        correct: false,
        explication: "Tu arriveras après le combat et tu perds ta vague."
      }
    ],
    aRetenir: "Téléportation sert à gagner un combat, pas à rejoindre un combat déjà perdu."
  },
  {
    id: "milieu-partie-cote",
    titre: "Une vague arrive au bot",
    situation: "Il est 18 minutes. Ton équipe est regroupée au mid. Une vague alliée arrive au bot, aucun ennemi n'est visible. Le dragon apparaît dans 2 minutes.",
    question: "Que fais-tu ?",
    options: [
      {
        texte: "Je vais pousser le bot jusqu'à leur inhibiteur.",
        correct: false,
        explication: "Sans vision et avec 5 ennemis invisibles, aller si loin est dangereux. Et le dragon arrive."
      },
      {
        texte: "Je prends la vague au bot côté de ma tour, puis je rejoins le dragon.",
        correct: true,
        explication: "Tu gagnes de l'or sans t'exposer et tu es déjà proche du dragon pour la suite."
      },
      {
        texte: "Je reste avec l'équipe au mid sans rien faire.",
        correct: false,
        explication: "La vague sera perdue alors que tu pouvais la prendre en sécurité."
      }
    ],
    aRetenir: "Décaler pour une vague, oui, mais du côté sûr et en direction du prochain objectif."
  },
  {
    id: "baron-inferiorite",
    titre: "Le baron à 4 contre 5",
    situation: "Le baron est disponible. Ton équipe est à 4, ton top est mort. Les 5 adversaires sont visibles près de la fosse.",
    question: "Que fais-tu ?",
    options: [
      {
        texte: "On lance le baron pour les prendre de vitesse.",
        correct: false,
        explication: "Ils sont 5 et tout proches. Ils vont te voler le baron ou vous attaquer pendant qu'il vous frappe."
      },
      {
        texte: "On recule, on défend nos tours et on nettoie les vagues.",
        correct: true,
        explication: "À 4 contre 5, tu limites les pertes. Tu reprendras le contrôle quand ton top reviendra."
      },
      {
        texte: "J'y vais seul en brousse pour tenter un assassinat.",
        correct: false,
        explication: "Seul face à 5 ennemis groupés, tu meurs et ton équipe se retrouve à 3."
      }
    ],
    aRetenir: "Infériorité numérique = pas d'objectif risqué. Défends et attends ton allié."
  },
  {
    id: "inhibiteur-menace",
    titre: "Une vague menace ton inhibiteur",
    situation: "Ta tour d'inhibiteur mid est tombée. Une grosse vague adverse arrive. Un ennemi pousse seul au top.",
    question: "Que fais-tu ?",
    options: [
      {
        texte: "Je nettoie la vague mid avant qu'elle n'atteigne l'inhibiteur.",
        correct: true,
        explication: "Perdre l'inhibiteur fait apparaître des super-sbires qui te mettront sous pression longtemps. La vague est la priorité."
      },
      {
        texte: "Je vais au top pour attraper l'ennemi seul.",
        correct: false,
        explication: "Pendant ce temps, la vague mid frappe ton inhibiteur. Défends d'abord la menace la plus coûteuse."
      },
      {
        texte: "Je vais farmer la jungle adverse.",
        correct: false,
        explication: "Tu t'éloignes alors que ta base est menacée."
      }
    ],
    aRetenir: "En défense, protège d'abord ce qui coûte le plus cher : l'inhibiteur."
  },
  {
    id: "ame-dragon-setup",
    titre: "Dragon pour l'âme",
    situation: "Ton équipe a 3 dragons. Le prochain donne l'âme. Il apparaît dans 1 minute. Ta vague arrive au milieu de la voie.",
    question: "Comment te prépares-tu ?",
    options: [
      {
        texte: "J'attends l'apparition au mid puis je descends.",
        correct: false,
        explication: "L'équipe adverse aura posé sa vision et pris la meilleure place avant toi."
      },
      {
        texte: "Je pousse ma vague, j'achète une balise et je rejoins la zone avec mon équipe.",
        correct: true,
        explication: "Vague poussée, vision et arrivée en avance : c'est la préparation complète d'un objectif."
      },
      {
        texte: "Je vais au top pour forcer l'adversaire à se diviser.",
        correct: false,
        explication: "Un mid assassin loin de l'objectif affaiblit ton équipe pour le combat le plus important."
      }
    ],
    aRetenir: "Un objectif majeur se prépare une minute avant : vague, vision, regroupement."
  }
]
