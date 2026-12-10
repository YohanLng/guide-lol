// Bases rédigées (ce qui ne change pas selon le rôle) et variantes par rôle (ce qui change vraiment).
// Les données officielles (nom, titre, sorts, recharges) viennent de Data Dragon : voir generes/.
// Les recommandations ci-dessous sont des analyses rédigées, non chiffrées : aucune statistique inventée.
import type { BaseRedigee, Champion, RoleId, SourceRecommandation, Variante } from './types'
import { fizz } from './champions/fizz'
import { yone } from './champions/yone'
import { ahri } from './champions/ahri'

/** Guides complets de la V1 (mid uniquement) : convertis en base commune + variante mid. */
export const anciens: Champion[] = [fizz, yone, ahri]

const ANALYSE_V1: SourceRecommandation = {
  type: 'analyse',
  libelle: 'Analyse rédigée du guide (V1), relue pour le patch de référence. Aucune statistique de victoire ni d’échantillon.',
}
const ANALYSE: SourceRecommandation = {
  type: 'analyse',
  libelle: 'Analyse rédigée du guide à partir des sorts officiels (Data Dragon). Aucune statistique de victoire ni d’échantillon.',
}

const EN_BREF_V1: Record<string, string> = {
  fizz: 'Assassin de mêlée : tu tiens la voie jusqu’au niveau 6, puis tu cherches les cibles isolées et les roams.',
  yone: 'Combattant à distance de mêlée : tu échanges avec ton E et ton A, tu farmes bien, puis tu portes les combats en fin de partie.',
  ahri: 'Mage mobile : tu pousses avec ton A, tu attrapes avec ton E et tu choisis tes combats grâce à ton R.',
}

function baseDepuisAncien(c: Champion): BaseRedigee {
  return {
    id: c.id,
    couleur: c.couleur,
    pitch: c.pitch,
    forces: c.forces,
    faiblesses: c.faiblesses,
    conseilsSorts: Object.fromEntries(c.sorts.map((s) => [s.touche, s.conseil])),
  }
}

function varianteDepuisAncien(c: Champion): Variante {
  return {
    champion: c.id,
    role: 'mid',
    enBref: EN_BREF_V1[c.id] ?? c.role,
    ordreCompetences: c.ordreCompetences,
    sortsInvocateur: c.sortsInvocateur,
    runes: c.runes,
    builds: c.builds,
    objectifsDebut: [],
    phases: c.phases,
    combos: c.combos,
    matchups: c.matchups,
    erreursFrequentes: c.erreursFrequentes,
    exercices: c.exercices,
    sources: [ANALYSE_V1],
  }
}

// ---------------------------------------------------------------- Lux

const luxBase: BaseRedigee = {
  id: 'lux',
  couleur: '#e9c46a',
  pitch:
    'Lux attaque de très loin : une entrave qui immobilise, une zone qui ralentit et un rayon qui traverse l’écran. Elle apprend à viser et à garder ses distances, au mid comme en support.',
  forces: [
    'Portée très longue : tu touches l’adversaire sans t’approcher.',
    'Son A immobilise jusqu’à deux cibles : une bonne entrave prépare un kill pour toute l’équipe.',
    'Son R a une portée immense et une recharge courte : tu participes aux combats éloignés.',
    'Son E révèle la zone où il est posé : pratique pour vérifier un buisson.',
  ],
  faiblesses: [
    'Aucune mobilité : un champion qui saute sur toi te met en danger.',
    'Si ton A est raté, tu n’as plus d’outil pour te défendre pendant plusieurs secondes.',
    'Elle consomme beaucoup de mana si tu lances tes sorts sans but.',
  ],
  conseilsSorts: {
    P: 'Après un sort qui touche, place une attaque de base sur la cible pour déclencher Illumination : c’est un gros bonus de dégâts gratuit.',
    A: 'Ton sort le plus important. Vise là où l’adversaire va, pas là où il est, et garde-le pour te défendre si un ennemi peut sauter sur toi.',
    Z: 'Le bâton protège à l’aller et au retour : vise un allié pour qu’il reçoive les deux boucliers.',
    E: 'Lance-le, puis réactive-le au bon moment. Posé dans un buisson, il te montre ce qui s’y cache.',
    R: 'Lance-le sur une cible déjà immobilisée ou ralentie. Avec une recharge courte, n’hésite pas à l’utiliser pour aider une autre voie.',
  },
}

const luxMid: Variante = {
  champion: 'lux',
  role: 'mid',
  enBref: 'Mage de contrôle à longue portée : tu nettoies vite les vagues avec ton E, puis tu aides les autres voies grâce à ta portée et à ton R.',
  ordreCompetences: 'R > E > A > Z (A au niveau 1 si un adversaire peut t’attaquer tôt, sinon E)',
  sortsInvocateur: ['Saut éclair', 'Embrasement'],
  runes: [
    {
      nom: 'Comète arcanique (poke)',
      principale: 'Sorcellerie',
      cle: 'Comète arcanique',
      lignes: ['Ruban de mana', 'Transcendance', 'Brûlure'],
      secondaire: 'Inspiration',
      lignesSecondaires: ['Chaussures magiques', 'Livraison de biscuits'],
      fragments: ['Force adaptative', 'Force adaptative', 'PV croissants'],
      pourquoi: 'Ton E touche souvent à distance : Comète arcanique ajoute des dégâts à chaque poke. Ruban de mana et les biscuits répondent à ton principal problème : le mana.',
    },
  ],
  builds: [
    {
      nom: 'Standard',
      quand: 'La plupart des parties : dégâts à distance et nettoyage rapide des vagues.',
      objetsDepart: ['anneau-doran', 'potion'],
      objetsCoeur: ['compagnon-luden', 'flamme-ombre', 'coiffe-rabadon'],
      bottes: 'bottes-sorcier',
      situationnels: ['sablier-zhonya', 'voile-banshee', 'baton-vide', 'morellonomicon'],
    },
  ],
  objectifsDebut: [
    'Apprends à nettoyer la vague avec ton E : une vague poussée vite, c’est du temps libre pour toi.',
    'Après une vague poussée, regarde où sont les combats : ton R couvre une grande partie de la carte.',
    'Garde ton A pour te défendre tant que le jungler adverse n’a pas été vu.',
  ],
  phases: [
    {
      phase: 'Début de partie',
      objectif: 'Farmer sans te faire attraper et gérer la vague',
      conseils: [
        'Touche l’adversaire avec ton E quand il vient prendre un sbire : il doit choisir entre l’or et sa vie.',
        'Ne pousse pas la vague jusqu’à la tour adverse sans savoir où est le jungler : tu n’as pas de fuite.',
        'Surveille ton mana : si tu tombes bas, prends les sbires à l’attaque de base et garde tes sorts pour les échanges.',
      ],
    },
    {
      phase: 'Milieu de partie',
      objectif: 'Bouger après chaque vague poussée',
      conseils: [
        'Fenêtre de roam : vague poussée avec ton E, adversaire encore occupé à farmer sous sa tour. Pars à ce moment, pas avant.',
        'Ton R peut aider une voie voisine depuis la rivière : préviens ton équipe que tu peux finir une cible.',
        'Pose ton E dans les buissons de la rivière avant d’y entrer : il te révèle ce qui s’y cache.',
      ],
    },
    {
      phase: 'Fin de partie',
      objectif: 'Rester derrière ta ligne et toucher les sorts',
      conseils: [
        'Place-toi derrière tes alliés : ton rôle est de toucher ton A et ton R, pas de prendre les coups.',
        'Avant un objectif, utilise ton E pour vérifier les buissons d’où l’adversaire peut venir.',
        'Si un assassin vise toi, garde ton A pour lui seul.',
      ],
    },
  ],
  combos: [
    { nom: 'Le poke de base', touches: 'E > Attaque', quand: 'En voie, pour user l’adversaire sans dépenser ton A.', difficulte: 1 },
    { nom: 'Entrave et rayon', touches: 'A > E > R', quand: 'Quand ton A touche : tu enchaînes tout sur la cible immobilisée.', difficulte: 2 },
  ],
  matchups: [],
  erreursFrequentes: [
    'Lancer son A dans les sbires sans viser : tu perds ta seule défense.',
    'Pousser la vague puis rester au milieu sans but : soit tu aides une voie, soit tu prends des camps sûrs.',
    'Garder son R trop longtemps : il revient vite, utilise-le.',
  ],
  exercices: [
    'Une partie entière : avant chaque roam, vérifie que ta vague est poussée. Note combien de fois tu pars avec une vague qui arrive vers ta tour.',
    'En partie personnalisée, entraîne-toi à lancer ton A sur un mannequin qui se déplace (demande à un ami ou vise les sbires en mouvement).',
  ],
  sources: [ANALYSE],
  aCompleter: ['Matchups contre les mids les plus joués', 'Variante de runes contre les assassins', 'Ordre des compétences selon l’adversaire'],
}

const luxSupport: Variante = {
  champion: 'lux',
  role: 'support',
  enBref: 'Support qui gêne à distance : tu fais reculer le duo adverse avec ton E, tu prépares les kills de ton carry avec ton A et tu protèges avec ton Z.',
  ordreCompetences: 'R > E > A > Z (A au niveau 1 pour défendre ou attraper)',
  sortsInvocateur: ['Saut éclair', 'Embrasement'],
  runes: [
    {
      nom: 'Comète arcanique (pression)',
      principale: 'Sorcellerie',
      cle: 'Comète arcanique',
      lignes: ['Ruban de mana', 'Transcendance', 'Brûlure'],
      secondaire: 'Inspiration',
      lignesSecondaires: ['Livraison de biscuits', 'Savoir cosmique'],
      fragments: ['Force adaptative', 'Force adaptative', 'PV croissants'],
      pourquoi: 'En support, tu touches surtout avec ton E à distance : Comète arcanique récompense ces touches. Les biscuits compensent le mana.',
    },
  ],
  builds: [
    {
      nom: 'Standard',
      quand: 'La plupart des parties : pression en voie puis contrôle en combat.',
      objetsDepart: ['tresor-mondes', 'potion'],
      objetsCoeur: ['malignance', 'flamme-ombre'],
      bottes: 'bottes-sorcier',
      situationnels: ['sablier-zhonya', 'voile-banshee', 'morellonomicon', 'compagnon-luden'],
    },
  ],
  objectifsDebut: [
    'Ne prends pas les sbires : ton or vient de l’objet de support. Laisse les coups de grâce à ton carry.',
    'Touche le carry adverse avec ton E quand il s’avance pour prendre un sbire.',
    'Pose une balise dans la rivière ou le buisson du côté du jungler adverse dès que tu peux.',
  ],
  phases: [
    {
      phase: 'Début de partie',
      objectif: 'Échanger en duo et gêner le farm adverse',
      conseils: [
        'Échange quand ton carry peut suivre : un A qui touche ne sert à rien si personne ne frappe la cible.',
        'Garde ton A face à un support qui engage (saut, grappin) : c’est ta réponse quand il arrive sur vous.',
        'Ton Z protège à l’aller et au retour : lance-le à travers ton carry quand le duo adverse engage.',
      ],
    },
    {
      phase: 'Milieu de partie',
      objectif: 'Pression et vision autour des dragons',
      conseils: [
        'Ton E posé dans un buisson te montre s’il est vide : utilise-le avant d’y faire entrer ton équipe.',
        'Après un retour à la base, pose des balises sur les entrées de la rivière avant le prochain dragon.',
        'Quand la voie du bas est stable, ton R peut aider le mid depuis la rivière.',
      ],
    },
    {
      phase: 'Fin de partie',
      objectif: 'Contrôler et protéger',
      conseils: [
        'Reste à portée de ton carry pour le protéger avec ton Z.',
        'Lance ton A pour arrêter le premier ennemi qui saute sur ton carry, pas au hasard dans le combat.',
        'Avant un objectif, éclaire les buissons avec ton E pour voir qui attend.',
      ],
    },
  ],
  combos: [
    { nom: 'Entrave pour le carry', touches: 'A > E > Attaque', quand: 'Quand ton carry est à portée de suivre ton entrave.', difficulte: 1 },
    { nom: 'Défense', touches: 'Z > A', quand: 'Quand le support adverse saute sur ton carry : bouclier puis entrave sur lui.', difficulte: 2 },
  ],
  matchups: [],
  erreursFrequentes: [
    'Prendre les sbires de ton carry : tu lui retires son or.',
    'Lancer son A dès que le duo adverse approche, puis ne plus rien avoir quand il engage vraiment.',
    'Oublier la vision : un support sans balise laisse son duo aveugle.',
  ],
  exercices: [
    'Une partie : compte tes balises posées à 15 minutes, puis vise un nombre plus haut la partie suivante.',
    'Une partie : n’utilise ton A qu’en réponse à un engagement adverse pendant les dix premières minutes, et note combien de fois il t’a sauvé.',
  ],
  sources: [ANALYSE],
  aCompleter: ['Matchups contre les supports et les carries les plus joués', 'Ordre des achats d’objets de support', 'Variante d’objets défensifs'],
}

// ---------------------------------------------------------------- Gwen

const gwenBase: BaseRedigee = {
  id: 'gwen',
  couleur: '#7fb7e6',
  pitch:
    'Gwen frappe au corps à corps avec des dégâts qui grandissent selon les PV de la cible, et se protège dans sa brume. Elle récompense les combats bien choisis, en voie du haut comme dans la jungle.',
  forces: [
    'Ses dégâts dépendent des PV de la cible : elle reste utile contre les champions résistants.',
    'Sa brume (Z) la rend inciblable par les ennemis qui restent dehors.',
    'Elle récupère des PV en frappant les champions.',
  ],
  faiblesses: [
    'Elle est au corps à corps : un adversaire à distance peut la toucher sans qu’elle réponde.',
    'Elle n’a qu’un ralentissement (son R) et aucun contrôle dur.',
    'Sa brume ne la protège pas des tours.',
  ],
  conseilsSorts: {
    P: 'Chaque attaque applique Mille coupures : plus tu frappes un champion, plus tu récupères de PV.',
    A: 'Ton A devient plus fort à chaque attaque de base qui touche avant de le lancer. Vise le centre de la zone : la cible au centre reçoit des dégâts bruts.',
    Z: 'Lance la brume contre des adversaires à distance ou pour bloquer un sort important. Elle ne te protège pas d’une tour ni des ennemis qui entrent dedans.',
    E: 'La ruée te rapproche et augmente ta portée d’attaque : frappe vite pour réduire sa recharge.',
    R: 'Trois activations possibles : la première ralentit, les suivantes font plus de dégâts. Ton seul outil pour rattraper une cible.',
  },
}

const gwenTop: Variante = {
  champion: 'gwen',
  role: 'top',
  enBref: 'Combattante de voie : tu tiens le duel au début, tu gagnes en puissance avec tes premiers objets, puis tu menaces la voie du côté.',
  ordreCompetences: 'R > A > E > Z (A au niveau 1, E au niveau 2, Z au niveau 3)',
  sortsInvocateur: ['Saut éclair', 'Téléportation'],
  runes: [
    {
      nom: 'Conquérant (duel)',
      principale: 'Précision',
      cle: 'Conquérant',
      lignes: ['Triomphe', 'Légende : alacrité', 'Coup de grâce'],
      secondaire: 'Volonté',
      lignesSecondaires: ['Second souffle', 'Surcroissance'],
      fragments: ['Vitesse d’attaque', 'Force adaptative', 'PV croissants'],
      pourquoi: 'Tes échanges durent plusieurs attaques : Conquérant se charge pendant le duel. Second souffle t’aide à rester en voie contre le poke.',
    },
  ],
  builds: [
    {
      nom: 'Standard',
      quand: 'La plupart des parties : dégâts sur la durée et résistance au combat.',
      objetsDepart: ['bouclier-doran', 'potion'],
      objetsCoeur: ['dent-nashor', 'createur-failles', 'sablier-zhonya'],
      bottes: 'bottes-sorcier',
      situationnels: ['coiffe-rabadon', 'baton-vide', 'morellonomicon', 'bottes-acier', 'sandales-mercure'],
    },
  ],
  objectifsDebut: [
    'Farme sous la pression sans perdre trop de PV : ton premier objet complet change le duel.',
    'Échange quand ton A est chargé par plusieurs attaques, pas à vide.',
    'Garde ta brume pour le sort le plus dangereux de l’adversaire.',
  ],
  phases: [
    {
      phase: 'Début de partie',
      objectif: 'Tenir la voie et gérer la vague',
      conseils: [
        'Contre un adversaire à distance, laisse la vague venir vers ta tour : il devra s’approcher de toi pour farmer.',
        'Lance ta brume quand l’adversaire t’attaque de loin : il doit entrer dedans pour te toucher.',
        'La voie est longue : avant de pousser loin, regarde où le jungler adverse a été vu.',
      ],
    },
    {
      phase: 'Milieu de partie',
      objectif: 'Pousser une voie du côté et menacer',
      conseils: [
        'Avec ton premier objet complet, tu peux pousser une voie du côté et forcer l’adversaire à venir.',
        'Garde Téléportation pour rejoindre un combat important ou revenir en voie après un retour à la base.',
        'Ne combats pas seule contre plusieurs adversaires sans brume disponible.',
      ],
    },
    {
      phase: 'Fin de partie',
      objectif: 'Entrer au bon moment dans les combats',
      conseils: [
        'Entre après que l’équipe adverse a utilisé ses contrôles.',
        'Utilise ta brume pour te couper des tireurs adverses pendant que tu frappes les cibles proches.',
        'Ton R ralentit : utilise la première activation pour rattraper, les suivantes pour finir.',
      ],
    },
  ],
  combos: [
    { nom: 'Échange chargé', touches: 'Attaque > Attaque > E > Attaque > A', quand: 'Échange en voie : charge ton A avant de le lancer.', difficulte: 2 },
    { nom: 'Poursuite', touches: 'R > E > A', quand: 'Pour rattraper une cible qui fuit.', difficulte: 2 },
  ],
  matchups: [],
  erreursFrequentes: [
    'Lancer son A sans attaques de base avant : il fait beaucoup moins de dégâts.',
    'Utiliser sa brume trop tôt, puis subir le sort clé de l’adversaire.',
    'Rester dans sa brume sous une tour adverse : elle ne protège pas des tours.',
  ],
  exercices: [
    'En partie personnalisée, pratique l’enchaînement attaques puis A sur les sbires et vise le centre de la zone.',
    'Une partie : note à quelle minute tu termines ton premier objet complet, puis essaie de faire mieux.',
  ],
  sources: [ANALYSE],
  aCompleter: ['Matchups contre les tops les plus joués', 'Variante de runes contre les adversaires à distance'],
}

const gwenJungle: Variante = {
  champion: 'gwen',
  role: 'jungle',
  enBref: 'Jungler de combat : tu nettoies les camps avec ton A, tu attaques une voie quand ton R est prêt, et tu te joins aux combats autour des objectifs.',
  ordreCompetences: 'R > A > E > Z (A au niveau 1)',
  sortsInvocateur: ['Châtiment', 'Saut éclair'],
  runes: [
    {
      nom: 'Conquérant (jungle)',
      principale: 'Précision',
      cle: 'Conquérant',
      lignes: ['Triomphe', 'Légende : alacrité', 'Coup de grâce'],
      secondaire: 'Volonté',
      lignesSecondaires: ['Second souffle', 'Surcroissance'],
      fragments: ['Vitesse d’attaque', 'Force adaptative', 'PV croissants'],
      pourquoi: 'Tes combats en escarmouche durent plusieurs attaques : Conquérant se charge pendant le combat.',
    },
  ],
  builds: [
    {
      nom: 'Standard',
      quand: 'La plupart des parties.',
      objetsDepart: ['compagnon-jungle', 'potion'],
      objetsCoeur: ['dent-nashor', 'createur-failles', 'sablier-zhonya'],
      bottes: 'bottes-sorcier',
      situationnels: ['coiffe-rabadon', 'baton-vide', 'morellonomicon', 'bottes-acier', 'sandales-mercure'],
    },
  ],
  objectifsDebut: [
    'Premier tour de jungle : apprends un ordre de camps et répète-le, en chargeant ton A sur les monstres avant de le lancer.',
    'Avant ton niveau 6, choisis des voies où ton allié a un contrôle : tu n’en as pas toi-même.',
    'Prépare le premier dragon : voie du bas poussée, vision dans la rivière, puis seulement l’objectif.',
  ],
  phases: [
    {
      phase: 'Début de partie',
      objectif: 'Un premier tour de jungle propre',
      conseils: [
        'Lance ton A au centre des camps de plusieurs monstres : il touche tout le groupe.',
        'Garde Châtiment pour le monstre le plus important ou pour un duel contre le jungler adverse.',
        'Ne rentre pas dans la jungle adverse sans savoir où est son jungler : sans contrôle, tu fuis mal.',
      ],
    },
    {
      phase: 'Milieu de partie',
      objectif: 'Escarmouches et objectifs',
      conseils: [
        'Ton R est ton seul ralentissement : attaque une voie quand il est disponible.',
        'Autour d’un dragon, ta brume te coupe des adversaires à distance : entre dans le combat quand ils sont dehors.',
        'Après un objectif pris, regarde la voie la plus proche : un adversaire isolé est une cible.',
      ],
    },
    {
      phase: 'Fin de partie',
      objectif: 'Combattre autour du Baron et des dragons',
      conseils: [
        'Ne commence pas le Baron sans vision autour de la fosse.',
        'Entre dans le combat après les contrôles adverses, avec ta brume prête.',
        'Garde Châtiment pour sécuriser l’objectif à la fin du combat.',
      ],
    },
  ],
  combos: [
    { nom: 'Camp de jungle', touches: 'Attaque > Attaque > E > Attaque > A', quand: 'Sur les camps : charge ton A avant de le lancer.', difficulte: 1 },
    { nom: 'Attaque de voie', touches: 'R > E > A', quand: 'Pour rattraper la cible de ton attaque surprise.', difficulte: 2 },
  ],
  matchups: [],
  erreursFrequentes: [
    'Attaquer une voie sans contrôle avant le niveau 6 : la cible marche simplement hors de portée.',
    'Lancer un objectif sans vision.',
    'Utiliser Châtiment sur un petit camp juste avant un objectif.',
  ],
  exercices: [
    'En partie personnalisée, chronomètre ton premier tour de jungle et répète-le trois fois pour le rendre régulier.',
    'Une partie : avant chaque attaque de voie, vérifie que ton R est disponible ou que ton allié a un contrôle.',
  ],
  sources: [ANALYSE],
  aCompleter: ['Ordre précis des camps au premier tour', 'Matchups contre les junglers les plus joués', 'Timings de réapparition à confirmer en jeu'],
}

// ---------------------------------------------------------------- Yone top

const yoneMid = varianteDepuisAncien(yone)
const yoneTop: Variante = {
  champion: 'yone',
  role: 'top',
  enBref: 'Même champion qu’au mid, mais dans une voie plus longue et isolée : tu échanges en mêlée, tu gères ta vague et tu rejoins l’équipe avec Téléportation.',
  ordreCompetences: yoneMid.ordreCompetences,
  sortsInvocateur: ['Saut éclair', 'Téléportation'],
  runes: yone.runes,
  builds: yone.builds,
  objectifsDebut: [
    'La voie est longue : un échange perdu se paie plus longtemps qu’au mid.',
    'Ton E te ramène à ton point de départ : engage avec, puis reviens en sécurité.',
    'Garde Téléportation pour revenir en voie ou rejoindre un combat important.',
  ],
  phases: [
    {
      phase: 'Début de partie',
      objectif: 'Tenir le duel en mêlée',
      conseils: [
        'Les adversaires du haut sont souvent au corps à corps et résistants : préfère des échanges courts avec ton E plutôt qu’un long duel.',
        'Prends les sbires avec ton A pour charger ta tornade sans t’exposer.',
        'Avant de pousser loin, regarde où le jungler adverse a été vu.',
      ],
    },
    {
      phase: 'Milieu de partie',
      objectif: 'Pousser une voie du côté',
      conseils: [
        'Pousse ta voie du haut pour forcer un adversaire à venir défendre.',
        'Utilise Téléportation pour rejoindre ton équipe sur un objectif.',
        'Ne reste pas seul loin de ta tour si l’adversaire a disparu de la carte.',
      ],
    },
    {
      phase: 'Fin de partie',
      objectif: 'Comme au mid',
      conseils: yoneMid.phases.find((p) => p.phase === 'Fin de partie')?.conseils ?? [],
    },
  ],
  combos: yone.combos,
  matchups: [],
  erreursFrequentes: yone.erreursFrequentes,
  exercices: yone.exercices,
  sources: [ANALYSE],
  aCompleter: ['Matchups contre les tops les plus joués', 'Adaptations d’objets propres à la voie du haut'],
}

// ---------------------------------------------------------------- Exports

export const bases: BaseRedigee[] = [...anciens.map(baseDepuisAncien), luxBase, gwenBase]
export const variantes: Variante[] = [...anciens.map(varianteDepuisAncien), luxMid, luxSupport, gwenTop, gwenJungle, yoneTop]

export const baseRedigee = (id: string) => bases.find((b) => b.id === id)
export const varianteRedigee = (id: string, role: RoleId) => variantes.find((v) => v.champion === id && v.role === role)
