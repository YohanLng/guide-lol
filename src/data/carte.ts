import type { ZoneCarte } from './types'

// Zones de la Faille de l'invocateur, vues par un joueur mid.
// Les timings sont indicatifs (patch 26.24) : vérifie-les en jeu, ils changent parfois d'un patch à l'autre.
// Les ids correspondent aux zones du SVG de la carte.

export const zones: ZoneCarte[] = [
  {
    id: "voie-top",
    nom: "Voie du haut (top)",
    type: "Voie",
    description: "La voie la plus longue en haut de la carte. On y trouve souvent des combattants ou des tanks qui jouent seuls.",
    conseilMid: "Tu peux y aller en roam par la rivière du haut quand ta vague est poussée. Vérifie d’abord que le jungler adverse n’est pas dans le coin."
  },
  {
    id: "voie-mid",
    nom: "Voie du milieu (mid)",
    type: "Voie",
    description: "La voie la plus courte, au centre de la carte. Elle donne accès rapidement aux deux moitiés de la rivière.",
    conseilMid: "C’est ta voie. Courte, elle te protège mieux près de ta tour, mais les ganks peuvent venir des deux côtés. Garde au moins une ward d’un côté de la rivière."
  },
  {
    id: "voie-bot",
    nom: "Voie du bas (bot)",
    type: "Voie",
    description: "La voie du bas, jouée à deux : un tireur et un support. Elle est proche du dragon.",
    conseilMid: "Les combats à deux contre deux y sont fréquents. Ton aide peut les décider, surtout avant un dragon."
  },
  {
    id: "base-bleue",
    nom: "Base bleue",
    type: "Base",
    description: "La base en bas à gauche de la carte. Elle contient la fontaine, la boutique, les inhibiteurs et le nexus de l’équipe bleue.",
    conseilMid: "Si tu es côté bleu, ta voie part vers le haut à droite. La fontaine te soigne et te permet d’acheter."
  },
  {
    id: "base-rouge",
    nom: "Base rouge",
    type: "Base",
    description: "La base en haut à droite de la carte. Elle contient la fontaine, la boutique, les inhibiteurs et le nexus de l’équipe rouge.",
    conseilMid: "Si tu es côté rouge, ta voie part vers le bas à gauche. L’interface est la même, seule la vue change."
  },
  {
    id: "tours",
    nom: "Tours",
    type: "Structure",
    description: "Chaque voie a plusieurs tours de chaque côté. Elles tirent sur les sbires et les champions ennemis à portée. Les premières tours ont des plaques qui donnent de l’or quand on les détruit.",
    conseilMid: "Ta tour est ton refuge. Ne te bats pas sous la tour adverse en début de partie : elle frappe très fort.",
    apparition: "Présentes dès le début. Les plaques disparaissent vers 14 min (indicatif, vérifier en jeu)."
  },
  {
    id: "inhibiteurs",
    nom: "Inhibiteurs",
    type: "Structure",
    description: "Une structure par voie dans chaque base, derrière les tours. Détruite, elle donne des super-sbires à l’équipe adverse dans cette voie.",
    conseilMid: "Un inhibiteur perdu crée une pression constante. En défense, nettoie les vagues avant qu’elles ne l’atteignent.",
    apparition: "Réapparaît quelques minutes après sa destruction (environ 5 min, vérifier en jeu)."
  },
  {
    id: "nexus",
    nom: "Nexus",
    type: "Structure",
    description: "Le cœur de chaque base. L’équipe qui détruit le nexus adverse gagne la partie. Il est protégé par deux tours.",
    conseilMid: "Ne poursuis pas un kill si tu peux finir le nexus. Et en défense, reste près de lui quand ta base est ouverte."
  },
  {
    id: "riviere",
    nom: "Rivière",
    type: "Rivière",
    description: "La diagonale qui coupe la carte en deux, entre les deux jungles. Elle relie les trois voies et donne accès au dragon et à la fosse du baron.",
    conseilMid: "C’est par là qu’arrivent la plupart des ganks contre toi. Une ward dans chaque moitié de la rivière te protège."
  },
  {
    id: "carapateur",
    nom: "Carapateur",
    type: "Objectif",
    description: "Un petit crabe neutre qui se déplace dans la rivière. Le tuer donne de l’or, de l’expérience et un sanctuaire de vision et de vitesse.",
    conseilMid: "Aide ton jungler à le prendre quand ta vague est poussée. C’est souvent là qu’ont lieu les premiers combats entre junglers.",
    apparition: "Apparaît en début de partie, puis réapparaît quelques minutes après sa mort (vérifier en jeu)."
  },
  {
    id: "fosse-baron",
    nom: "Fosse du Baron Nashor",
    type: "Objectif",
    description: "La fosse en haut de la rivière. Le Baron Nashor y apparaît en milieu de partie. Le tuer renforce l’équipe et ses sbires pendant un temps.",
    conseilMid: "Ne le lance jamais sans vision, ni quand l’équipe adverse est au complet et proche. Prépare-le une minute avant avec ta vague poussée.",
    apparition: "Apparaît vers 20 min, puis réapparaît quelques minutes après sa mort (indicatif, vérifier en jeu)."
  },
  {
    id: "fosse-dragon",
    nom: "Fosse du dragon",
    type: "Objectif",
    description: "La fosse en bas de la rivière. Les dragons élémentaires y apparaissent tour à tour. Quatre dragons donnent l’âme du dragon, puis le dragon ancestral peut apparaître.",
    conseilMid: "Le mid est la voie la plus proche après le bot. Pousse ta vague avant chaque dragon pour arriver à temps.",
    apparition: "Premier dragon vers 5 min, puis réapparition quelques minutes après chaque mort (indicatif, vérifier en jeu)."
  },
  {
    id: "buff-bleu",
    nom: "Buff bleu",
    type: "Jungle",
    description: "Un grand monstre de jungle. Le tuer donne un bonus temporaire qui aide surtout pour le mana et le temps de recharge des sorts.",
    conseilMid: "Ton jungler peut te le laisser en milieu de partie. Utile pour Ahri, qui consomme beaucoup de mana.",
    apparition: "Apparaît tôt en début de partie, puis réapparaît quelques minutes après sa mort (vérifier en jeu)."
  },
  {
    id: "buff-rouge",
    nom: "Buff rouge",
    type: "Jungle",
    description: "Un grand monstre de jungle. Le tuer donne un bonus temporaire : tes attaques brûlent et ralentissent, et tu récupères de la vie.",
    conseilMid: "Utile pour gagner un duel ou poursuivre. Laisse-le à ton jungler en début de partie, sauf s’il te le propose.",
    apparition: "Apparaît tôt en début de partie, puis réapparaît quelques minutes après sa mort (vérifier en jeu)."
  },
  {
    id: "jungle",
    nom: "Jungle",
    type: "Jungle",
    description: "Les zones entre les voies, remplies de camps de monstres. Chaque équipe a sa moitié. Le jungler y farme et en sort pour ganker.",
    conseilMid: "N’entre pas seul dans la jungle adverse sans vision. En milieu de partie, c’est là que se produisent beaucoup de morts évitables."
  },
  {
    id: "larves",
    nom: "Larves du Néant",
    type: "Objectif",
    description: "Un groupe de petits monstres qui apparaît dans la fosse du haut en début de partie. Ils donnent un bonus utile pour attaquer les tours.",
    conseilMid: "Aide ton jungler s’il les attaque et que ta vague est poussée. Sinon, préviens-le que tu ne peux pas venir.",
    apparition: "Début de partie, dans la fosse du haut (horaire exact à vérifier en jeu)."
  },
  {
    id: "heraut",
    nom: "Héraut de la Faille",
    type: "Objectif",
    description: "Un monstre qui apparaît dans la fosse du haut après les larves. On peut l’invoquer ensuite pour charger une tour et la détruire plus vite.",
    conseilMid: "Le héraut peut être lâché au mid pour casser la tour adverse. Demande-le si ta voie est poussée et que ton équipe peut en profiter.",
    apparition: "Après les larves, avant le baron (horaire exact à vérifier en jeu)."
  },
  {
    id: "brousses",
    nom: "Brousses",
    type: "Rivière",
    description: "Les hautes herbes réparties dans les voies, la rivière et la jungle. Un champion à l’intérieur est invisible pour ceux qui sont dehors, sauf s’ils ont de la vision.",
    conseilMid: "Les brousses de rivière près du mid sont les endroits classiques pour une ward. Elles servent aussi d’embuscade à Fizz et Ahri."
  }
]
