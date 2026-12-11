import { ArrowRight, BookOpen, Library, Map, Swords, TrendingUp } from 'lucide-react'
import { dictionnaire, objets, PATCH, progression, zones } from '../data'
import { lien } from '../lib/router'
import { CarteChampion } from './Guides'
import { useAvancement } from './Progression'
import { useProgression } from '../lib/stockage'
import { CarteFaille } from '../ui/CarteFaille'
import { aller } from '../lib/router'
import { lazy, Suspense, useRef, useState } from 'react'
import { elementsCarte, ficheCarte } from '../data/carte3d'
import { useHalo } from '../ui/effets'
import { Apparition, BoutonAimant } from '../ui/animes'
import { catalogue, variantes } from '../data/guides'
import { Coins, Losange, TitreSection } from '../ui/ornements'

export const SECTIONS = [
  { id: 'guides', nom: 'Guides', icone: Swords, texte: `Les ${catalogue.length} champions par rôle, des guides détaillés et leurs matchups.` },
  { id: 'dictionnaire', nom: 'Dictionnaire', icone: BookOpen, texte: `${dictionnaire.length} termes du jargon expliqués simplement.` },
  { id: 'catalogue', nom: 'Catalogue', icone: Library, texte: `${objets.length} objets, les runes et les sorts d'invocateur.` },
  { id: 'carte', nom: 'Carte', icone: Map, texte: `La Faille en 3D : ${elementsCarte.length} éléments et ${zones.length} zones cliquables.` },
  { id: 'progression', nom: 'Progression', icone: TrendingUp, texte: `${progression.length} étapes, des exercices et des scénarios de macro.` },
] as const

const Carte3D = lazy(() => import('../ui/Carte3D'))
const nomDe = (id: string) => ficheCarte(id)?.nom ?? id

/** Visuel de l'accueil : la carte 3D (un clic ouvre la fiche dans la section Carte), en 2D si WebGL manque. */
function CarteAccueil() {
  const [indisponible, setIndisponible] = useState(false)
  // Le visuel est masqué sur mobile (≤ 860 px) : inutile d'y télécharger la 3D.
  const [grandEcran] = useState(() => typeof window === 'undefined' || window.matchMedia('(min-width: 861px)').matches)
  if (!grandEcran) return null
  if (indisponible) return <CarteFaille onSelect={(id) => aller('carte', id)} nomZone={nomDe} />
  return (
    <Suspense fallback={<div className="carte-3d"><div className="carte-3d-attente">Chargement de la carte 3D…</div></div>}>
      <Carte3D onSelect={(id) => aller('carte', id)} nomDe={nomDe} onErreur={() => setIndisponible(true)} />
    </Suspense>
  )
}

const guidesDetailles = catalogue.filter((c) => variantes.some((v) => v.champion === c.id))

export function Accueil() {
  const av = useAvancement()
  const { estFait } = useProgression()
  const prochaine = progression.find((e) => !estFait('etape:' + e.id))
  const heros = useRef<HTMLElement>(null)
  useHalo(heros)
  return (
    <div className="page">
      <section className="heros" ref={heros}>
        <div className="heros-texte">
          <div className="surtitre"><Losange /> Guide mid · patch {PATCH}</div>
          <h1>Progresse au mid, <span>une notion à la fois.</span></h1>
          <p className="discret" style={{ fontSize: '1.12rem', maxWidth: 560 }}>
            Des fiches pour tous les champions, rangées par rôle, des guides détaillés, le vocabulaire du jeu, les objets, la carte et un parcours d'exercices pour passer de débutant à joueur solide.
          </p>
          <div className="ligne" style={{ marginTop: 18, gap: 6 }}>
            <BoutonAimant principal href={lien('progression', prochaine?.id ?? '')}>
              {av.etapesFaites === 0 ? 'Commencer le parcours' : prochaine ? `Reprendre : ${prochaine.titre}` : 'Revoir le parcours'} <ArrowRight size={16} />
            </BoutonAimant>
            <BoutonAimant href={lien('guides')}>Voir les guides</BoutonAimant>
          </div>
          <div style={{ maxWidth: 360, marginTop: 22 }}>
            <div className="ligne" style={{ justifyContent: 'space-between' }}>
              <span className="tres-discret">Ta progression</span>
              <span className="tres-discret">{av.etapesFaites}/{av.total} étapes · {av.macroReussis}/{av.totalMacro} scénarios</span>
            </div>
            <div className="barre-progression" style={{ marginTop: 6 }}><div style={{ width: `${(av.etapesFaites / av.total) * 100}%` }} /></div>
          </div>
        </div>
        <div className="heros-visuel carte-verre" style={{ padding: 10 }}>
          <Coins />
          <CarteAccueil />
        </div>
      </section>

      <Apparition>
      <TitreSection>Les cinq sections</TitreSection>
      <div className="grille grille-4" style={{ marginBottom: 34 }}>
        {SECTIONS.map((s, i) => (
          <a key={s.id} className="tuile" href={lien(s.id)} style={{ ['--i' as string]: i }}>
            <s.icone size={24} color="var(--laiton)" />
            <h3 style={{ margin: '12px 0 4px' }}>{s.nom}</h3>
            <p className="discret" style={{ margin: 0, fontSize: '0.9rem' }}>{s.texte}</p>
          </a>
        ))}
      </div>
      </Apparition>

      <Apparition>
      <TitreSection>Guides détaillés</TitreSection>
      <div className="grille grille-cat">
        {guidesDetailles.map((c, i) => <CarteChampion key={c.id} c={c} rang={i} />)}
      </div>
      </Apparition>
    </div>
  )
}
