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
        explication: "Rentrer après le crash est souvent bien, mais ici l’objectif arrive trop vite. Tu risques d’arriver en retard au combat."
      },
      {
        texte: "Je reste en voie pour farmer la vague suivante.",
        correct: false,
        explication: "Ton jungler et ton bot se battront à un de moins. Le farm d’une vague vaut moins qu’un dragon."
      },
      {
        texte: "Je pars au dragon sans finir la vague.",
        correct: false,
        explication: "Sans vague poussée, le mid adverse peut arriver avant toi ou prendre tes sbires sous ta tour. Pousse d’abord."
      }
    ],
    aRetenir: "Vague poussée = droit de bouger. Pousse, puis rejoins l’objectif en avance."
  },
  {
    id: "jungler-invisible",
    titre: "Le jungler adverse a disparu",
    situation: "Il est 4 minutes. Le jungler adverse a été vu en haut de la carte il y a 30 secondes. Ta vague est au milieu de la voie, tu n’as pas de ward.",
    question: "Comment joues-tu les prochaines secondes ?",
    options: [
      {
        texte: "J’attaque mon adversaire, il est seul.",
        correct: false,
        explication: "Tu ne sais pas s’il est seul. Le jungler a eu le temps de venir vers le mid."
      },
      {
        texte: "Je farme près de mes sbires et je pose une ward côté top de la rivière.",
        correct: true,
        explication: "Le jungler vient du haut : c’est ce côté qu’il faut couvrir. Tu continues à farmer sans t’avancer."
      },
      {
        texte: "Je rentre à la base par précaution.",
        correct: false,
        explication: "Tu perdrais ta vague pour un danger que tu peux surveiller avec une ward."
      }
    ],
    aRetenir: "Jungler adverse invisible = prudence + vision du côté d’où il vient."
  },
  {
    id: "mid-adverse-roam",
    titre: "Ton adversaire quitte la voie",
    situation: "Ton adversaire de voie vient de partir vers le bot. Ta vague et la sienne se rencontrent au milieu.",
    question: "Quelle est la meilleure réaction ?",
    options: [
      {
        texte: "Je préviens le bot par un ping, puis je pousse vite ma vague jusqu’à sa tour.",
        correct: true,
        explication: "Le bot est prévenu. Toi, tu gagnes du farm et tu peux frapper la tour pendant son absence."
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
        explication: "Aller à l’opposé ne protège pas ton bot et laisse ta voie vide."
      }
    ],
    aRetenir: "Adversaire parti : préviens d’abord par un ping, puis pousse ou suis-le selon ta vague."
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
        texte: "Je rentre maintenant et j’accepte de perdre une partie de la vague.",
        correct: true,
        explication: "Ta tour tuera une partie des sbires. Tu perds un peu d’or mais tu reviens plein de vie."
      },
      {
        texte: "Je tente un all-in pour le surprendre.",
        correct: false,
        explication: "Il a l’avantage de vie. C’est le genre de mort évitable à noter dans ton journal."
      }
    ],
    aRetenir: "Une vague perdue coûte moins cher qu’une mort."
  },
  {
    id: "larves-priorite",
    titre: "Les larves du Néant",
    situation: "Début de partie. Ton jungler signale les larves par un ping, côté top. Ta vague est sous ta tour, le mid adverse a la priorité.",
    question: "Que fais-tu ?",
    options: [
      {
        texte: "J’y vais tout de suite pour aider.",
        correct: false,
        explication: "Le mid adverse a la priorité : il arrivera avant toi et tu laisses ta vague mourir."
      },
      {
        texte: "Je préviens mon jungler que je n’ai pas la priorité et je farme.",
        correct: true,
        explication: "Ton jungler peut décider seul en connaissant la situation. Tu évites un combat perdu d’avance."
      },
      {
        texte: "Je vais au dragon à la place.",
        correct: false,
        explication: "Seul et sans priorité, tu ne prendras pas le dragon et tu t’exposes."
      }
    ],
    aRetenir: "Pas de priorité = communique et reste. Ne rejoins pas un objectif en retard."
  },
  {
    id: "carapateur-debut",
    titre: "Le carapateur apparaît",
    situation: "Le carapateur apparaît dans la rivière. Les deux junglers vont se le disputer côté bot. Ta vague vient de crasher chez l’adversaire.",
    question: "Que fais-tu ?",
    options: [
      {
        texte: "Je descends vers la rivière côté bot pour soutenir mon jungler.",
        correct: true,
        explication: "Tu as la priorité grâce au crash. Ta présence donne l’avantage à ton jungler dans le duel."
      },
      {
        texte: "Je reste en voie au cas où.",
        correct: false,
        explication: "Ta vague est poussée, c’est le moment idéal pour bouger. Rester gâche ta priorité."
      },
      {
        texte: "Je vais voler le buff rouge adverse.",
        correct: false,
        explication: "Entrer seul dans la jungle adverse sans information est risqué, et ton jungler reste seul."
      }
    ],
    aRetenir: "Le crash t’achète du temps : utilise-le pour aider ton jungler en rivière."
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
        explication: "Tu gaspilles le moment où il est absent. Tu peux gagner de l’or en plus avant de rentrer."
      },
      {
        texte: "Je pousse la vague et je frappe la tour pour prendre des plaques, puis je rentre.",
        correct: true,
        explication: "Les plaques donnent de l’or. Tu profites de son absence et tu rentres après le crash."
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
        texte: "Je demande à mon bot de reculer par un ping et je garde ma Téléportation.",
        correct: true,
        explication: "À 2 contre 3 sous leur tour, reculer est la bonne décision. Garder ton sort te laisse une option pour plus tard."
      },
      {
        texte: "Je marche vers le bot pour aider.",
        correct: false,
        explication: "Tu arriveras après le combat et tu perds ta vague."
      }
    ],
    aRetenir: "Téléporte-toi dans un combat que ton équipe peut encore gagner, jamais dans un combat déjà perdu."
  },
  {
    id: "milieu-partie-cote",
    titre: "Une vague arrive au bot",
    situation: "Il est 18 minutes. Ton équipe est regroupée au mid. Une vague alliée arrive au bot, aucun ennemi n’est visible. Le dragon apparaît dans 2 minutes.",
    question: "Que fais-tu ?",
    options: [
      {
        texte: "Je vais pousser le bot jusqu’à leur inhibiteur.",
        correct: false,
        explication: "Sans vision et avec 5 ennemis invisibles, aller si loin est dangereux. Et le dragon arrive."
      },
      {
        texte: "Je prends la vague au bot du côté de ma tour, puis je rejoins le dragon.",
        correct: true,
        explication: "Tu gagnes de l’or sans t’exposer et tu es déjà proche du dragon pour la suite."
      },
      {
        texte: "Je reste avec l’équipe au mid sans rien faire.",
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
        explication: "Ils sont 5 et tout proches. Ils vont vous voler le baron ou vous attaquer pendant que vous le frappez."
      },
      {
        texte: "On recule, on défend nos tours et on nettoie les vagues.",
        correct: true,
        explication: "À 4 contre 5, tu limites les pertes. Tu reprendras le contrôle quand ton top reviendra."
      },
      {
        texte: "J’y vais seul en brousse pour tenter un assassinat.",
        correct: false,
        explication: "Seul face à 5 ennemis groupés, tu meurs et ton équipe se retrouve à 3."
      }
    ],
    aRetenir: "Infériorité numérique = pas d’objectif risqué. Défends et attends ton allié."
  },
  {
    id: "inhibiteur-menace",
    titre: "Une vague menace ton inhibiteur",
    situation: "Ta tour d’inhibiteur mid est tombée. Une grosse vague adverse arrive. Un ennemi pousse seul au top.",
    question: "Que fais-tu ?",
    options: [
      {
        texte: "Je nettoie la vague mid avant qu’elle n’atteigne l’inhibiteur.",
        correct: true,
        explication: "Perdre l’inhibiteur fait apparaître des super-sbires qui te mettront sous pression longtemps. La vague est la priorité."
      },
      {
        texte: "Je vais au top pour attraper l’ennemi seul.",
        correct: false,
        explication: "Pendant ce temps, la vague mid frappe ton inhibiteur. Défends d’abord la menace la plus coûteuse."
      },
      {
        texte: "Je vais farmer la jungle adverse.",
        correct: false,
        explication: "Tu t’éloignes alors que ta base est menacée."
      }
    ],
    aRetenir: "En défense, protège d’abord ce qui coûte le plus cher : l’inhibiteur."
  },
  {
    id: "ame-dragon-setup",
    titre: "Dragon pour l’âme",
    situation: "Ton équipe a 3 dragons. Le prochain donne l’âme. Il apparaît dans 1 minute. Ta vague arrive au milieu de la voie.",
    question: "Comment te prépares-tu ?",
    options: [
      {
        texte: "J’attends l’apparition au mid puis je descends.",
        correct: false,
        explication: "L’équipe adverse aura posé sa vision et pris la meilleure place avant toi."
      },
      {
        texte: "Je pousse ma vague, j’achète une balise et je rejoins la zone avec mon équipe.",
        correct: true,
        explication: "Vague poussée, vision et arrivée en avance : c’est la préparation complète d’un objectif."
      },
      {
        texte: "Je vais au top pour forcer l’adversaire à se diviser.",
        correct: false,
        explication: "Un mid assassin loin de l’objectif affaiblit ton équipe pour le combat le plus important."
      }
    ],
    aRetenir: "Un objectif majeur se prépare une minute avant : vague, vision, regroupement."
  },
  {
    id: "vague-avant-recall",
    titre: "Assez d’or pour rentrer",
    situation: "Il est 7 minutes. Tu as l’or pour ton premier gros composant. Ta vague est au milieu de la voie et une nouvelle vague alliée arrive derrière toi.",
    question: "Comment prépares-tu ton retour à la base ?",
    options: [
      {
        texte: "Je lance mon recall tout de suite, là où je suis.",
        correct: false,
        explication: "Tes sbires vont se faire pousser vers ta tour pendant ton absence. Tu perds une partie de la vague et l’adversaire prend la priorité."
      },
      {
        texte: "Je pousse vite les deux vagues jusqu’à sa tour, puis je rentre.",
        correct: true,
        explication: "Une grosse vague qui crashe met longtemps à revenir. Ton adversaire doit la gérer pendant que tu achètes : tu ne perds presque rien."
      },
      {
        texte: "J’attends d’avoir encore plus d’or pour acheter l’objet entier.",
        correct: false,
        explication: "Garder de l’or en poche ne te rend pas plus fort. Ton composant t’aide déjà dans la voie."
      }
    ],
    aRetenir: "Avant un recall : pousse, crashe, puis rentre. La vague travaille pour toi pendant ton absence."
  },
  {
    id: "roam-ou-plaques",
    titre: "Roam ou plaques ?",
    situation: "Ta vague vient de crasher sous la tour adverse. Ton adversaire est rentré à la base. Au bot, l’ennemi s’est avancé sans ward, et ton bot a toute sa vie. Ton jungler est au top.",
    question: "Que fais-tu ?",
    options: [
      {
        texte: "Je reste pour taper les plaques de la tour mid.",
        correct: false,
        explication: "Les plaques rapportent de l’or, mais ta vague est déjà morte sous la tour. Tu ne pourras taper que quelques secondes."
      },
      {
        texte: "Je descends au bot par la rivière pour un gank à 3 contre 2.",
        correct: true,
        explication: "Vague crashée et adversaire absent : tu peux bouger sans rien perdre. Une voie avancée sans ward est la cible idéale."
      },
      {
        texte: "Je vais au top aider mon jungler.",
        correct: false,
        explication: "Ton jungler est déjà au top. Tu doublerais l’aide sur une voie au lieu d’en créer une nouvelle."
      },
      {
        texte: "J’envahis la jungle adverse seul.",
        correct: false,
        explication: "Sans information sur le jungler adverse, entrer seul dans sa jungle est risqué et rapporte peu."
      }
    ],
    aRetenir: "Pars en roam quand ta vague est crashée et qu’une cible facile t’attend ailleurs."
  },
  {
    id: "dive-sous-tour",
    titre: "Ils plongent sous ta tour",
    situation: "Tu es niveau 4 avec la moitié de ta vie. Le mid et le jungler adverses arrivent sous ta tour pour te tuer. Ta vague alliée est sous ta tour avec toi.",
    question: "Comment réagis-tu ?",
    options: [
      {
        texte: "Je reste sous la tour, je recule derrière elle et j’utilise Saut éclair si je suis attrapé.",
        correct: true,
        explication: "La tour frappe celui qui t’attaque. Plus tu restes longtemps en vie sous elle, plus le plongeon leur coûte cher."
      },
      {
        texte: "Je fonce sur le mid adverse pour le tuer en premier.",
        correct: false,
        explication: "À 1 contre 2 avec la moitié de ta vie, tu quittes la protection de la tour et tu offres le kill."
      },
      {
        texte: "Je sors de la tour pour fuir dans la rivière.",
        correct: false,
        explication: "La rivière est loin de ta tour et sans protection. Ils te rattrapent facilement à deux."
      }
    ],
    aRetenir: "Sous ta tour, chaque seconde de survie coûte des PV à l’adversaire. Reste dans sa portée."
  },
  {
    id: "heraut-timer",
    titre: "Le héraut arrive",
    situation: "Le héraut apparaît dans une minute côté top. Ta vague va crasher chez l’adversaire. Ton jungler est à côté de la fosse, le jungler adverse a été vu au bot.",
    question: "Que fais-tu ?",
    options: [
      {
        texte: "Je rentre à la base acheter et je reviens en voie.",
        correct: false,
        explication: "Tu laisses ton jungler seul au moment où il a besoin d’aide. Le héraut va plus vite à deux."
      },
      {
        texte: "Je crashe ma vague, je pose une ward côté top et j’aide mon jungler au héraut.",
        correct: true,
        explication: "Ta vague crashée te libère, le jungler adverse est loin. C’est l’occasion de prendre le héraut vite et en sécurité."
      },
      {
        texte: "Je vais au bot pour surveiller le jungler adverse.",
        correct: false,
        explication: "Le jungler adverse est loin du héraut : c’est justement le moment de le prendre, pas de partir dans l’autre sens."
      }
    ],
    aRetenir: "Objectif proche, vague crashée, jungler adverse loin : aide ton jungler tout de suite."
  },
  {
    id: "baron-apres-combat",
    titre: "Combat gagné près du baron",
    situation: "Il est 27 minutes. Ton équipe vient de gagner un combat près du baron : 3 adversaires sont morts pour encore 30 secondes. Ton équipe est à 4 avec la moitié de sa vie.",
    question: "Quelle est la meilleure suite ?",
    options: [
      {
        texte: "On prend le baron tout de suite, puis on pousse avec le buff.",
        correct: true,
        explication: "Avec 3 ennemis morts, les 2 survivants ne peuvent pas contester sérieusement. Le baron renforce tes sbires pour casser des tours ensuite."
      },
      {
        texte: "On rentre tous à la base pour acheter.",
        correct: false,
        explication: "Tu gaspilles l’avantage du combat. Les ennemis reviendront en jeu avant que tu aies converti quoi que ce soit."
      },
      {
        texte: "Je pars farmer une voie de côté pendant que mon équipe décide.",
        correct: false,
        explication: "Ton équipe a besoin de tes dégâts pour prendre le baron vite. Farmer maintenant, c’est ralentir l’objectif."
      }
    ],
    aRetenir: "Après un combat gagné, convertis tout de suite en objectif. Le baron d’abord, les achats après."
  },
  {
    id: "side-lane-ennemis-absents",
    titre: "Seul en voie de côté",
    situation: "Il est 22 minutes. Tu farmes une vague au top, seul. Sur la minimap, tu ne vois que 2 ennemis, au bot. Ta vague approche de la tour adverse.",
    question: "Que fais-tu ?",
    options: [
      {
        texte: "Je continue à pousser jusqu’à la tour, elle est presque à moi.",
        correct: false,
        explication: "Trois ennemis peuvent t’attendre en brousse. Un mid fragile seul loin de son équipe est une proie facile."
      },
      {
        texte: "Je prends les sbires sans dépasser le milieu de la voie, puis je reviens vers mon équipe.",
        correct: true,
        explication: "Tu gardes l’or de la vague sans t’exposer. Trois ennemis invisibles, c’est un piège possible."
      },
      {
        texte: "J’entre dans la jungle adverse pour poser des wards seul.",
        correct: false,
        explication: "Entrer seul dans une zone sans vision quand trois ennemis manquent, c’est la mort évitable typique."
      }
    ],
    aRetenir: "Plus il manque d’ennemis sur la minimap, moins tu avances en voie de côté."
  },
  {
    id: "mia-vague-poussee",
    titre: "MIA pendant que tu pousses",
    situation: "Ta vague pousse vers la tour adverse. Ton bot envoie un ping MIA : le support et le jungler adverses ont disparu. Tu n’as pas de ward dans la rivière.",
    question: "Comment réagis-tu ?",
    options: [
      {
        texte: "Je recule de mon côté de la rivière et je finis de farmer à distance.",
        correct: true,
        explication: "Deux ennemis disparus peuvent venir au mid. Reculer te met hors de portée et tu perds au pire quelques sbires."
      },
      {
        texte: "J’ignore le ping, ils vont sûrement au dragon.",
        correct: false,
        explication: "Tu n’en sais rien. Ignorer un signal MIA est une cause fréquente de ganks réussis."
      },
      {
        texte: "Je m’avance pour finir la vague plus vite sous leur tour.",
        correct: false,
        explication: "Sous leur tour, tu es loin de chez toi et sans vision : la pire position face à deux ennemis invisibles."
      }
    ],
    aRetenir: "Ping MIA = recule d’abord, réfléchis ensuite. Quelques sbires perdus valent moins qu’une mort."
  },
  {
    id: "kill-pv-bas",
    titre: "Kill gagné, vie presque vide",
    situation: "Tu viens de tuer le mid adverse mais il te reste très peu de vie. Ta vague est au milieu de la voie. Le jungler adverse n’a pas été vu depuis une minute.",
    question: "Que fais-tu ?",
    options: [
      {
        texte: "Je vais taper les plaques de sa tour.",
        correct: false,
        explication: "Avec si peu de vie, le jungler adverse peut te tuer en quelques coups. Ton kill serait annulé."
      },
      {
        texte: "Je rentre à la base tout de suite pour dépenser l’or du kill.",
        correct: true,
        explication: "Ton adversaire est mort, tu ne perds presque rien en voie. Tu reviens plus fort et en pleine vie."
      },
      {
        texte: "Je reste farmer en voie, je n’ai rien à craindre.",
        correct: false,
        explication: "Le jungler adverse est invisible. Rester bas en vie, c’est lui offrir un kill gratuit."
      }
    ],
    aRetenir: "Après un kill, si tu es bas en vie, rentre. Un kill ne vaut que si tu ne meurs pas juste après."
  },
  {
    id: "retard-en-voie",
    titre: "En retard dans la voie",
    situation: "Il est 9 minutes. Tu es mort deux fois, ton adversaire a un objet d’avance. Sa vague pousse vers ta tour.",
    question: "Comment joues-tu ?",
    options: [
      {
        texte: "Je cherche un all-in pour récupérer mon retard.",
        correct: false,
        explication: "Avec un objet de retard, l’all-in tourne presque toujours en sa faveur. Tu lui donnerais encore plus d’avance."
      },
      {
        texte: "Je farme sous ma tour, j’évite les échanges et je préviens mon jungler.",
        correct: true,
        explication: "Ta tour t’aide à farmer en sécurité. Tu limites l’écart, et ton jungler peut profiter d’un adversaire qui s’avance."
      },
      {
        texte: "Je quitte ma voie pour aller aider le top.",
        correct: false,
        explication: "Ta vague mourrait sous ta tour et tu prendrais encore plus de retard en or et en expérience."
      }
    ],
    aRetenir: "En retard : farme en sécurité, évite les échanges et attends l’aide ou ton power spike."
  },
  {
    id: "objet-contre-assassins-ad",
    titre: "Trois assassins physiques",
    situation: "Tu joues Ahri. L’équipe adverse a trois menaces qui font des dégâts physiques et sautent sur toi en combat. Tu as fini ton premier objet.",
    question: "Quel objet ajoutes-tu en priorité ?",
    options: [
      {
        texte: "Le Sablier de Zhonya.",
        correct: true,
        explication: "Il donne de l’armure et un actif qui te rend intouchable quelques secondes. Idéal contre des assassins physiques qui plongent sur toi."
      },
      {
        texte: "Le Voile de la banshee.",
        correct: false,
        explication: "Il protège surtout contre les dégâts magiques. Ici, la menace est physique."
      },
      {
        texte: "La Coiffe de Rabadon, pour faire encore plus de dégâts.",
        correct: false,
        explication: "Plus de dégâts ne servent à rien si tu meurs avant d’avoir lancé tes sorts."
      }
    ],
    aRetenir: "Regarde d’où viennent les dégâts adverses : armure contre le physique, résistance magique contre le magique."
  },
  {
    id: "objet-anti-soin",
    titre: "L’équipe adverse se soigne beaucoup",
    situation: "L’équipe adverse a un support qui soigne et un combattant qui récupère beaucoup de vie en combat. Tes dégâts ne suffisent plus à les tuer.",
    question: "Que changes-tu dans ton achat ?",
    options: [
      {
        texte: "J’achète des potions en plus.",
        correct: false,
        explication: "Les potions te soignent toi. Elles ne réduisent pas les soins adverses."
      },
      {
        texte: "J’achète un objet anti-soin, comme le Morellonomicon.",
        correct: true,
        explication: "L’anti-soin réduit les soins des ennemis que tu touches. Tes dégâts redeviennent suffisants pour finir tes cibles."
      },
      {
        texte: "Je ne change rien, mes dégâts finiront par suffire.",
        correct: false,
        explication: "Tant que leurs soins compensent tes dégâts, ils gagnent les combats longs. Il faut répondre avec un objet."
      }
    ],
    aRetenir: "Beaucoup de soins en face = anti-soin tôt. Un seul membre de l’équipe peut suffire à l’apporter."
  },
  {
    id: "timer-dragon-annonce",
    titre: "Le dragon vient d’être pris",
    situation: "Il est 10 minutes. L’équipe adverse vient de prendre le dragon. Le prochain dragon apparaît 5 minutes plus tard.",
    question: "Que fais-tu de cette information ?",
    options: [
      {
        texte: "Rien, mon jungler s’en occupe.",
        correct: false,
        explication: "Ton jungler a beaucoup à suivre. Si personne n’annonce le timer, ton équipe arrivera en retard."
      },
      {
        texte: "J’annonce « dragon à 15 min » dans le chat et je prépare ma vague et ma vision vers 14 min.",
        correct: true,
        explication: "Le timer annoncé aide toute l’équipe. Une minute de préparation te permet d’arriver en avance avec ta vague poussée."
      },
      {
        texte: "Je vais attendre devant la fosse dès maintenant.",
        correct: false,
        explication: "Cinq minutes d’attente, c’est beaucoup d’or et d’expérience perdus en voie."
      }
    ],
    aRetenir: "Objectif pris = note l’heure, annonce le retour, prépare-toi une minute avant."

  }
]
