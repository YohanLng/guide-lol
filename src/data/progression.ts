import type { EtapeProgression } from './types'

// Programme de progression pour un joueur mid débutant.
// Rythme conseillé : 1 notion par session, puis 2 parties pour l'appliquer.
// Après chaque partie, note tes morts évitables et tes vagues perdues.
// Un seul matchup travaillé à la fois.

export const progression: EtapeProgression[] = [
  // ───────────── BASES ─────────────
  {
    id: "bases-last-hit",
    niveau: "Bases",
    titre: "Le last hit : ton premier revenu",
    objectif: "Donner le dernier coup aux sbires pour toucher leur or, sans gaspiller tes sorts.",
    lecon: [
      "Un sbire ne te rapporte de l’or que si c’est toi qui l’achèves. C’est le last hit. Taper un sbire plein de vie ne sert à rien, sauf pour pousser.",
      "Regarde la barre de vie des sbires, pas ton champion. Quand un sbire passe sous la valeur d’une de tes attaques de base, frappe.",
      "Les sbires à distance ont moins de vie que les sbires de mêlée. Les sbires d’artillerie (les canons) rapportent plus : ne les rate jamais.",
      "Au début, garde tes sorts pour l’adversaire. Utilise-les sur les sbires seulement si tu vas en rater plusieurs d’un coup.",
      "Ton compteur de CS (en haut à droite) mesure ton farm. C’est ton premier indicateur de progrès."
    ],
    exercices: [
      {
        id: "ex-last-hit-entrainement",
        titre: "Last hit sans adversaire",
        duree: "10 min",
        consigne: "En mode Entraînement, sans objets ni runes offensives, fais uniquement des attaques de base sur les sbires pendant 10 minutes de jeu.",
        reussite: "Au moins 60 CS à 10 min. Recommence jusqu’à l’atteindre deux fois de suite."
      },
      {
        id: "ex-last-hit-partie",
        titre: "Compter ses CS en partie",
        duree: "2 parties",
        consigne: "En partie, regarde ton compteur de CS à 10 min et note-le. Ne cherche rien d’autre que farmer proprement.",
        reussite: "Score noté sur les 2 parties, et la 2e au moins égale à la 1re."
      },
      {
        id: "ex-canons",
        titre: "Zéro canon perdu",
        duree: "2 parties",
        consigne: "Avant chaque vague avec un sbire d’artillerie, prépare-toi à le finir, quitte à utiliser un sort.",
        reussite: "Pas plus de 2 canons ratés par partie avant 14 min."
      }
    ],
    termes: ["last-hit", "cs", "vague", "mid"]
  },
  {
    id: "bases-lire-vague",
    niveau: "Bases",
    titre: "Lire sa vague",
    objectif: "Savoir de quel côté ta vague avance et pourquoi, pour choisir quand pousser ou attendre.",
    lecon: [
      "Une vague, c’est le groupe de sbires qui arrive dans ta voie. Elle avance vers le côté qui a le moins de sbires.",
      "Si tu tapes beaucoup de sbires adverses, ta vague pousse vers leur tour. Si tu ne fais que des last hits, elle reste à peu près au milieu.",
      "Pousser vite (fast push) : tu nettoies la vague avec tes sorts. Pousser lentement (slow push) : tu tues d’abord les sbires à distance adverses et ta vague grossit.",
      "Quand ta vague arrive sous la tour adverse, elle crashe. La tour tue tes sbires, et la vague suivante revient vers toi.",
      "Retiens une règle simple : une vague près de ta tour = tu es en sécurité. Une vague près de leur tour = tu es exposé aux ganks."
    ],
    exercices: [
      {
        id: "ex-dire-sa-vague",
        titre: "Annoncer sa vague",
        duree: "2 parties",
        consigne: "Toutes les minutes avant 10 min, dis à voix haute où va ta vague : « vers moi », « au milieu » ou « vers eux ».",
        reussite: "Tu l’as fait au moins 8 fois par partie sans oublier."
      },
      {
        id: "ex-slow-push",
        titre: "Construire un slow push",
        duree: "10 min",
        consigne: "En mode Entraînement ou en partie calme, tue d’abord les sbires à distance adverses, puis laisse ta vague grossir sur 2 vagues avant de pousser.",
        reussite: "Ta grosse vague arrive sous la tour adverse au moins 2 fois dans la session."
      }
    ],
    termes: ["vague", "slow-push", "fast-push", "crash", "freeze", "tour"]
  },
  {
    id: "bases-recall",
    niveau: "Bases",
    titre: "Bien rentrer à la base",
    objectif: "Rentrer au bon moment pour ne perdre ni or ni expérience.",
    lecon: [
      "Le recall prend quelques secondes. Si tu rentres au mauvais moment, ta vague meurt sous ta tour et tu perds son or.",
      "Le meilleur moment : juste après avoir poussé ta vague sous la tour adverse. Elle met du temps à revenir, tu ne perds presque rien.",
      "Rentre aussi quand tu as assez d’or pour un objet utile ou un gros composant. Rentrer avec beaucoup d’or en poche, c’est jouer moins fort que prévu.",
      "Si tu es bas en vie et que ta vague pousse vers toi, rentre quand même. Une vague perdue coûte moins cher qu’une mort.",
      "Avant de rentrer, regarde la minimap. Si un ennemi n’est pas visible, recule dans une zone sûre pour lancer ton recall."
    ],
    exercices: [
      {
        id: "ex-recall-apres-crash",
        titre: "Recall après crash",
        duree: "2 parties",
        consigne: "Pour chaque retour à la base avant 15 min, pousse d’abord ta vague jusqu’à la tour adverse, sauf si ta vie est trop basse.",
        reussite: "Au moins 2 recalls sur 3 faits après un crash. Note les vagues perdues pendant tes retours."
      },
      {
        id: "ex-recall-or",
        titre: "Rentrer avec un plan d’achat",
        duree: "2 parties",
        consigne: "Avant chaque recall, décide ce que tu vas acheter. Ne rentre pas avec une somme qui ne permet aucun achat utile, sauf urgence.",
        reussite: "Chaque retour se termine par un achat prévu à l’avance."
      }
    ],
    termes: ["recall", "crash", "reset-vague", "vague", "tempo"]
  },
  {
    id: "bases-minimap",
    niveau: "Bases",
    titre: "La minimap contre les morts évitables",
    objectif: "Prendre l’habitude de regarder la minimap pour éviter les ganks.",
    lecon: [
      "Beaucoup de morts de débutant viennent d’un ennemi qu’on n’a pas vu arriver. La minimap te le montre souvent quelques secondes avant.",
      "Prends un réflexe : un coup d’œil à la minimap après chaque last hit. C’est court et ça devient automatique.",
      "Si le jungler adverse n’est pas visible et que ta vague est loin devant, joue prudent. Reste près de ta tour ou derrière tes sbires.",
      "Pose une ward dans une brousse de rivière, du côté d’où le jungler adverse a le plus de chances d’arriver. Une ward bien placée, c’est une mort évitée.",
      "Après chaque partie, compte tes morts évitables : celles où tu aurais pu voir le danger sur la minimap."
    ],
    exercices: [
      {
        id: "ex-journal-morts",
        titre: "Journal des morts évitables",
        duree: "2 parties",
        consigne: "Après chaque partie, revois chaque mort. Classe-la : « évitable » (je pouvais voir ou éviter) ou « non évitable ».",
        reussite: "Journal rempli pour les 2 parties, avec moins de morts évitables dans la 2e."
      },
      {
        id: "ex-ward-riviere",
        titre: "Une ward avant 3 min",
        duree: "2 parties",
        consigne: "Pose ta première ward dans une brousse de rivière avant la fin de la 3e minute, puis renouvelle-la dès que ta ward est disponible.",
        reussite: "Pas plus d’une mort due à un gank de jungler avant 10 min."
      }
    ],
    termes: ["minimap", "gank", "ward", "vision", "brousse", "jungler"]
  },
  {
    id: "bases-trade",
    niveau: "Bases",
    titre: "Échanger des coups (trade)",
    objectif: "Taper l’adversaire quand il ne peut pas répondre, et reculer avant sa riposte.",
    lecon: [
      "Un trade, c’est un court échange de dégâts. Le but : en faire plus que tu n’en reçois.",
      "Le meilleur moment pour frapper : quand l’adversaire vient de lancer un sort important. Il est en cooldown : il ne peut plus répondre pareil.",
      "Autre bon moment : quand il s’avance pour faire un last hit. Il regarde le sbire, pas toi.",
      "Après ton échange, recule. Rester sur place laisse l’adversaire répondre. En plus, les sbires adverses te ciblent quand tu frappes un champion.",
      "Surveille ton mana. Lancer tous tes sorts sur les sbires te laisse sans rien quand l’occasion arrive."
    ],
    exercices: [
      {
        id: "ex-trade-cooldown",
        titre: "Punir un sort raté",
        duree: "2 parties",
        consigne: "Sur un seul matchup, repère le sort principal adverse. Chaque fois qu’il le rate ou le gaspille, fais un trade court puis recule.",
        reussite: "Au moins 3 trades gagnés de cette façon par partie, sans mourir pendant un trade."
      },
      {
        id: "ex-mana-10",
        titre: "Garder son mana",
        duree: "2 parties",
        consigne: "Avant 6 min, garde toujours assez de mana pour au moins un combo complet de ton champion.",
        reussite: "Tu n’es jamais à court de mana au moment d’un échange dans les 2 parties."
      }
    ],
    termes: ["trade", "cooldown", "mana", "skillshot", "poke", "all-in"]
  },

  {
    id: "bases-sorts-invocateur",
    niveau: "Bases",
    titre: "Tes sorts d’invocateur",
    objectif: "Savoir quand utiliser Saut éclair, Embrasement ou Téléportation, et suivre ceux de l’adversaire.",
    lecon: [
      "Tes deux sorts d’invocateur (touches D et F par défaut) sont choisis avant la partie. En mid, on prend presque toujours Saut éclair, avec Embrasement ou Téléportation.",
      "Saut éclair te téléporte sur une courte distance. Il sert surtout à survivre : garde-le pour éviter une mort, pas pour poursuivre un ennemi déjà presque mort.",
      "Embrasement brûle un ennemi et réduit ses soins. Il est fort pour finir un all-in en voie, quand l’adversaire est à portée et bas en vie.",
      "Ces sorts ont un long cooldown. Quand l’adversaire utilise son Saut éclair, il est beaucoup plus vulnérable pendant plusieurs minutes : c’est le moment d’attaquer avec ton jungler.",
      "Pour suivre les sorts adverses, ouvre le tableau des scores (Tab) ou écris dans le chat l’heure à laquelle il les a utilisés."
    ],
    exercices: [
      {
        id: "ex-flash-defensif",
        titre: "Saut éclair pour survivre",
        duree: "2 parties",
        consigne: "N’utilise Saut éclair que pour éviter une mort. Après la partie, note chaque utilisation : « m’a sauvé » ou « gaspillé ».",
        reussite: "Aucun Saut éclair gaspillé à poursuivre un ennemi dans les 2 parties."
      },
      {
        id: "ex-suivre-flash-adverse",
        titre: "Suivre le Saut éclair adverse",
        duree: "2 parties",
        consigne: "Quand ton adversaire de voie utilise Saut éclair, signale-le à ton équipe et joue plus agressif dans les minutes qui suivent.",
        reussite: "Au moins 1 Saut éclair adverse signalé par partie, et au moins une action offensive tentée pendant son cooldown."
      }
    ],
    termes: ["sorts-invocateur", "saut-eclair", "embrasement", "teleportation", "cooldown", "all-in"]
  },

  // ───────────── INTERMÉDIAIRE ─────────────
  {
    id: "inter-gestion-vague",
    niveau: "Intermédiaire",
    titre: "Gérer sa vague : freeze, slow push, reset",
    objectif: "Contrôler la position de ta vague pour farmer en sécurité ou préparer un roam.",
    lecon: [
      "Tu sais déjà lire ta vague. Maintenant, tu vas la diriger. Trois outils : le freeze, le slow push et le reset.",
      "Le freeze : tu maintiens ta vague juste devant ta tour en ne faisant que des last hits. L’adversaire doit s’avancer pour farmer, ce qui l’expose aux ganks de ton jungler.",
      "Le slow push : tu laisses ta vague grossir pendant plusieurs vagues, puis elle crashe d’un coup sous la tour adverse. Parfait avant un recall ou un roam.",
      "Le reset : après un crash, la vague revient vers le milieu. Si tu rentres juste après un crash, tu ne perds presque rien.",
      "Le freeze est l’outil du joueur qui veut jouer prudemment : en gardant la vague près de ta tour, tu farmes en sécurité et l’adversaire doit s’avancer pour farmer. Choisis l’outil selon ton état et celui de l’adversaire."
    ],
    exercices: [
      {
        id: "ex-freeze",
        titre: "Tenir un freeze",
        duree: "2 parties",
        consigne: "Une fois par partie, quand ta vague est près de ta tour, maintiens-la à cet endroit pendant au moins 2 vagues en ne faisant que des last hits.",
        reussite: "Freeze tenu 2 vagues sans perdre de sbire ni mourir."
      },
      {
        id: "ex-crash-roam",
        titre: "Slow push puis roam",
        duree: "2 parties",
        consigne: "Construis un slow push sur 2 vagues, laisse-le crasher sous la tour adverse, puis va aider une autre voie ou la rivière.",
        reussite: "Au moins un roam par partie lancé après un crash, sans vague perdue à ton retour."
      }
    ],
    termes: ["freeze", "slow-push", "reset-vague", "crash", "vague", "gank", "roam"]
  },
  {
    id: "inter-matchup",
    niveau: "Intermédiaire",
    titre: "Connaître son matchup",
    objectif: "Savoir quand ton champion est plus fort ou plus faible que l’adversaire en face, et jouer en conséquence.",
    lecon: [
      "Un matchup, c’est l’affrontement entre ton champion et celui d’en face. Certains te sont favorables, d’autres non (un counter).",
      "Chaque champion a des niveaux forts : souvent le niveau 2, le niveau 3 et le niveau 6 avec l’ultime. Le premier à atteindre le niveau 2 peut lancer un échange gagnant.",
      "Repère le sort clé adverse : celui qui le rend dangereux ou qui lui permet de fuir. Quand il est en cooldown, c’est ta fenêtre.",
      "Dans un matchup difficile, vise d’abord à ne pas perdre la voie : farme, évite les échanges, attends ton power spike ou ton jungler.",
      "Travaille un seul matchup à la fois. Après la partie, note ce qui a marché et ce qui t’a fait perdre des PV."
    ],
    exercices: [
      {
        id: "ex-fiche-matchup",
        titre: "Fiche matchup",
        duree: "2 parties",
        consigne: "Avant la partie, lis la fiche du matchup sur la page de ton champion. Écris en une phrase son sort clé et son niveau fort.",
        reussite: "Fiche remplie pour 2 matchups, et un trade réussi pendant le cooldown du sort clé dans chaque partie."
      },
      {
        id: "ex-niveau-2",
        titre: "Course au niveau 2",
        duree: "2 parties",
        consigne: "Le niveau 2 arrive après la première vague complète et le premier sbire de la deuxième. Sois en voie à temps et atteins le niveau 2 avant ton adversaire.",
        reussite: "Niveau 2 atteint en premier dans au moins une des 2 parties, avec un échange tenté juste après."
      }
    ],
    termes: ["matchup", "counter", "power-spike", "level-up", "xp", "cooldown", "trade"]
  },
  {
    id: "inter-stats-objets",
    niveau: "Intermédiaire",
    titre: "Stats, résistances et objets",
    objectif: "Comprendre ce que font tes stats et choisir un objet selon l’équipe adverse.",
    lecon: [
      "Fizz et Ahri font des dégâts magiques (AP). Yone fait surtout des dégâts physiques (AD), avec une part magique.",
      "L’armure réduit les dégâts physiques. La résistance magique réduit les dégâts magiques. Les PV, c’est ta vie totale.",
      "La pénétration magique et la létalité ignorent une partie des résistances adverses. Elles sont fortes contre des cibles peu résistantes.",
      "Un power spike, c’est un moment où tu deviens nettement plus fort : un niveau clé ou un objet fini. Joue plus agressif à ce moment.",
      "Adapte ton achat : contre beaucoup de dégâts magiques, de la résistance magique peut sauver ta partie. Regarde le tableau des scores (touche Tab) pour voir leurs objets."
    ],
    exercices: [
      {
        id: "ex-lire-tab",
        titre: "Lire le tableau adverse",
        duree: "2 parties",
        consigne: "À chaque retour à la base, ouvre le tableau des scores et identifie qui fait le plus de dégâts dans l’équipe adverse, et de quel type.",
        reussite: "Au moins un achat par partie justifié par ce que tu as lu (défensif ou pénétration)."
      },
      {
        id: "ex-power-spike",
        titre: "Jouer son power spike",
        duree: "2 parties",
        consigne: "Note les deux moments où ton champion devient fort (niveau 6, premier objet fini). Cherche un trade ou un all-in juste après chacun.",
        reussite: "Tu as tenté au moins une action offensive à chaque power spike, notée après la partie."
      }
    ],
    termes: ["ap", "ad", "armure", "resistance-magique", "penetration", "letalite", "pv", "power-spike"]
  },
  {
    id: "inter-vision",
    niveau: "Intermédiaire",
    titre: "La vision : voir avant d’être vu",
    objectif: "Placer des wards et des balises de contrôle aux bons endroits pour toi et ton équipe.",
    lecon: [
      "La vision te dit où sont les ennemis. Sans vision, chaque brousse peut cacher un piège.",
      "En mid, tes zones clés sont les deux côtés de la rivière. Une ward de chaque côté te protège des ganks.",
      "La balise de contrôle révèle et désactive les wards adverses. Achète-en une à chaque retour si tu as l’or.",
      "Avant un objectif, la vision compte encore plus. L’équipe qui voit le mieux choisit où se battre.",
      "N’entre pas seul dans une zone sans vision en milieu de partie : c’est une cause très fréquente de mort évitable."
    ],
    exercices: [
      {
        id: "ex-balise",
        titre: "Une balise à chaque retour",
        duree: "2 parties",
        consigne: "Achète une balise de contrôle à chaque retour à la base, dès que tu as l’or, et pose-la dans une brousse de rivière ou près d’un objectif.",
        reussite: "Au moins 3 balises posées par partie."
      },
      {
        id: "ex-score-vision",
        titre: "Suivre son score de vision",
        duree: "2 parties",
        consigne: "À la fin de chaque partie, note ton score de vision dans l’écran de fin. Pose une ward dès qu’elle est disponible.",
        reussite: "Score de vision de la 2e partie supérieur à celui de la 1re."
      }
    ],
    termes: ["ward", "balise-controle", "vision", "brousse", "zone"]
  },
  {
    id: "inter-objectifs",
    niveau: "Intermédiaire",
    titre: "Les objectifs neutres",
    objectif: "Connaître les objectifs de la carte et aider ton jungler à les prendre.",
    lecon: [
      "Dragons, larves du Néant, héraut, carapateur : ces monstres donnent des bonus à toute l’équipe. On les appelle objectifs.",
      "Le mid est la voie la plus proche des deux côtés de la rivière. Tu es donc le premier à pouvoir aider ton jungler.",
      "Pour aider, il te faut la priorité : ta vague pousse vers l’adversaire, lui doit rester farmer, toi tu es libre de bouger.",
      "Retiens les timers. Quand un objectif est pris, regarde l’heure et estime son retour. Ton équipe le saura grâce à toi.",
      "Pas de priorité ? N’y va pas seul. Préviens ton équipe et reste en voie : un mid qui arrive en retard perd souvent le combat."
    ],
    exercices: [
      {
        id: "ex-timers",
        titre: "Annoncer les timers",
        duree: "2 parties",
        consigne: "À chaque objectif pris par l’une ou l’autre équipe, écris dans le chat de ton équipe l’heure approximative de son retour.",
        reussite: "Au moins 3 timers annoncés par partie."
      },
      {
        id: "ex-priorite-objectif",
        titre: "Pousser avant l’objectif",
        duree: "2 parties",
        consigne: "Quand ton jungler signale un dragon ou les larves par un ping, pousse d’abord ta vague, puis rejoins-le.",
        reussite: "Tu arrives avec une vague poussée sur au moins 2 objectifs par partie."
      }
    ],
    termes: ["objectif", "dragon", "larves", "heraut", "carapateur", "priorite", "timer"]
  },
  {
    id: "inter-roam",
    niveau: "Intermédiaire",
    titre: "Quitter sa voie au bon moment (roam)",
    objectif: "Aider une autre voie sans perdre ton farm ni ta tour.",
    lecon: [
      "Un roam, c’est quitter ta voie pour aller aider ailleurs. Ça peut décider une partie, mais ça a un coût.",
      "Règle de base : pousse ta vague avant de partir. Sinon, elle meurt sous ta tour et l’adversaire prend l’avance.",
      "Choisis une cible réaliste : une voie poussée vers l’ennemi, un adversaire bas en vie, ou un objectif à prendre.",
      "Si ton adversaire de voie part avant toi, ping ton équipe tout de suite. Puis pousse ou suis-le selon ta vague.",
      "Un roam raté n’est pas grave si ta vague était poussée. Reviens vite et note ce qui n’a pas marché."
    ],
    exercices: [
      {
        id: "ex-roam-crash",
        titre: "Roam uniquement après crash",
        duree: "2 parties",
        consigne: "Ne quitte ta voie que quand ta vague vient de crasher sous la tour adverse. Après chaque roam, note : réussi, raté, ou rien gagné.",
        reussite: "Aucune vague perdue sous ta tour à cause d’un roam."
      },
      {
        id: "ex-ping-mia",
        titre: "Signaler son adversaire",
        duree: "2 parties",
        consigne: "Dès que ton adversaire de voie disparaît, signale-le à ton équipe avec un ping.",
        reussite: "Au moins 3 signalements par partie."
      }
    ],
    termes: ["roam", "crash", "priorite", "gank", "tempo", "bot", "top"]
  },

  // ───────────── AVANCÉ ─────────────
  {
    id: "avance-pousser-decaler",
    niveau: "Avancé",
    titre: "Pousser et décaler en milieu de partie",
    objectif: "Savoir où te placer quand la phase de voie se termine.",
    lecon: [
      "Après les premières tours, les voies se mélangent. Ton rôle : récupérer les vagues libres sans t’exposer.",
      "Décaler, c’est aller chercher une vague dans une voie voisine. Fais-le quand une vague arrive près de ta tour et que personne ne la prend.",
      "Le split push consiste à pousser seul une voie pendant que ton équipe tient ailleurs. C’est un rôle de spécialiste : un mid assassin le fait rarement seul.",
      "Avant d’aller dans une voie de côté, compte les ennemis visibles. S’il en manque plusieurs, ils t’attendent peut-être.",
      "Reviens toujours vers ton équipe avant un objectif. Farmer pendant que ton équipe se bat à quatre, c’est perdre le combat."
    ],
    exercices: [
      {
        id: "ex-compter-ennemis",
        titre: "Compter les ennemis visibles",
        duree: "2 parties",
        consigne: "Avant d’entrer dans une voie de côté après 15 min, compte les ennemis visibles sur la minimap. S’il en manque 3 ou plus, n’avance pas au-delà du milieu de la voie.",
        reussite: "Aucune mort seul en voie de côté après 15 min."
      },
      {
        id: "ex-vagues-libres",
        titre: "Ramasser les vagues libres",
        duree: "2 parties",
        consigne: "Entre deux combats, va chercher la vague qui arrive le plus près d’une de tes tours, puis reviens vers ton équipe.",
        reussite: "Ton CS continue d’augmenter entre 15 et 25 min, sans mort évitable."
      }
    ],
    termes: ["split-push", "macro", "tour", "plaques", "minimap", "teleportation"]
  },
  {
    id: "avance-defendre",
    niveau: "Avancé",
    titre: "Défendre et jouer en retard",
    objectif: "Limiter les dégâts quand ton équipe est derrière, sans offrir plus d’avance à l’adversaire.",
    lecon: [
      "Quand l’adversaire a de l’avance, il cherche le snowball : gagner encore plus vite. Ton but est de le ralentir.",
      "Défends depuis tes tours. Elles frappent fort et t’aident à tuer les vagues en sécurité.",
      "Nettoie les vagues dangereuses, surtout celles qui menacent un inhibiteur. Une vague qui atteint un inhibiteur peut coûter très cher.",
      "Un adversaire en avance vaut une prime élevée. Une bonne embuscade sur lui peut te remettre dans la partie.",
      "Évite les combats à découvert sans vision. Attends une erreur : un ennemi seul, un objectif mal préparé."
    ],
    exercices: [
      {
        id: "ex-defense-vague",
        titre: "Nettoyer sous sa tour",
        duree: "2 parties",
        consigne: "Dans les parties où tu es derrière, nettoie chaque vague qui arrive sur ta tour mid avant de bouger ailleurs.",
        reussite: "Pas plus d’une mort évitable par partie après 15 min."
      },
      {
        id: "ex-prime",
        titre: "Repérer les primes",
        duree: "2 parties",
        consigne: "Ouvre le tableau des scores et repère l’adversaire qui vaut la plus grosse prime. Ne te bats contre lui qu’avec un allié ou une embuscade.",
        reussite: "Tu sais citer après chaque partie qui avait la plus grosse prime et si ton équipe l’a récupérée."
      }
    ],
    termes: ["tour", "inhibiteur", "prime", "snowball", "reset-vague", "nexus"]
  },
  {
    id: "avance-autour-objectif",
    niveau: "Avancé",
    titre: "Jouer autour d’un objectif",
    objectif: "Préparer un dragon ou un baron à l’avance pour que ton équipe arrive la première.",
    lecon: [
      "Un objectif se gagne avant le combat. L’équipe qui arrive tôt, avec de la vision et ses vagues poussées, a l’avantage.",
      "Environ une minute avant l’apparition, pousse ta vague et rentre acheter si besoin. Puis rejoins ton équipe avec une ward ou une balise.",
      "Place-toi pour menacer les ennemis qui entrent dans la zone. Un champion mobile comme Fizz ou Ahri peut attendre en brousse un ennemi isolé.",
      "Choisis ton focus avant le combat : la cible fragile qui fait le plus de dégâts. Ne lance pas ton ultime sur un tank.",
      "Pour le baron et l’âme du dragon, ne force pas si l’équipe adverse est au complet et pas la tienne. Laisser un objectif vaut mieux que perdre le combat et la partie."
    ],
    exercices: [
      {
        id: "ex-minute-avant",
        titre: "La minute avant",
        duree: "2 parties",
        consigne: "Pour chaque dragon ou baron, regarde le timer et commence ta préparation une minute avant : vague poussée, achat, ward.",
        reussite: "Tu es dans la zone de l’objectif avant son apparition au moins 2 fois par partie."
      },
      {
        id: "ex-focus",
        titre: "Annoncer son focus",
        duree: "2 parties",
        consigne: "Avant chaque combat d’objectif, choisis ta cible prioritaire et signale-la à ton équipe.",
        reussite: "Au moins 2 combats par partie où tu as visé la cible annoncée."
      },
      {
        id: "ex-renoncer",
        titre: "Savoir renoncer",
        duree: "2 parties",
        consigne: "Si ton équipe est en infériorité numérique au moment d’un objectif, propose de le céder plutôt que de forcer.",
        reussite: "Aucun combat perdu en infériorité numérique sur un objectif."
      }
    ],
    termes: ["baron", "dragon", "ame-dragon", "timer", "vision", "focus", "engage", "objectif"]
  },
  {
    id: "avance-teamfight",
    niveau: "Avancé",
    titre: "Ton rôle en teamfight",
    objectif: "Te placer et choisir ta cible pour faire tes dégâts sans mourir en premier.",
    lecon: [
      "Un teamfight, c’est un combat à plusieurs joueurs de chaque côté. Le mid fait souvent beaucoup de dégâts : ton équipe a besoin que tu restes en vie.",
      "Ne lance pas le combat toi-même si tu es fragile. Laisse ton tank ou ton support faire l’engage, puis entre quand les sorts adverses sont utilisés.",
      "Vise la cible fragile qui fait le plus de dégâts : le tireur ou le mage adverse. Un combo complet sur le tank ne change presque rien.",
      "Un assassin comme Fizz attend sur le côté pour plonger au bon moment. Un mage comme Ahri reste derrière ses alliés et touche ce qui est à portée.",
      "Avant de lancer ton ultime, demande-toi : qui peut me contrôler (cc) ? S’il a encore son sort, attends ou change d’angle."
    ],
    exercices: [
      {
        id: "ex-entrer-second",
        titre: "Entrer en second",
        duree: "2 parties",
        consigne: "Dans chaque teamfight, attends que ton équipe ou l’adversaire ait engagé avant d’utiliser tes sorts principaux.",
        reussite: "Tu n’es pas le premier mort de ton équipe dans au moins 2 teamfights sur 3."
      },
      {
        id: "ex-cible-fragile",
        titre: "Viser la bonne cible",
        duree: "2 parties",
        consigne: "Avant chaque teamfight, repère le tireur ou le mage adverse. Revois tes combats après la partie et note sur qui tu as lancé ton ultime.",
        reussite: "Au moins 2 ultimes par partie lancés sur une cible fragile, pas sur le tank."
      },
      {
        id: "ex-cc-adverse",
        titre: "Repérer le contrôle adverse",
        duree: "2 parties",
        consigne: "Pour chaque teamfight, nomme à voix haute le champion adverse qui a le contrôle le plus dangereux, et reste hors de sa portée tant qu’il ne l’a pas utilisé.",
        reussite: "Moins de morts en teamfight dans la 2e partie que dans la 1re."
      }
    ],
    termes: ["teamfight", "engage", "focus", "burst", "cc", "peel", "assassin", "mage"]
  }
]
