import { ArrowRight, BookOpen, Library, Map, Swords, TrendingUp } from 'lucide-react'
import { champions, dictionnaire, objets, PATCH, progression, zones } from '../data'
import { lien } from '../lib/router'
import { CarteChampion } from './Guides'
import { useAvancement } from './Progression'
import { useProgression } from '../lib/stockage'
import { CarteFaille } from '../ui/CarteFaille'
import { aller } from '../lib/router'
import { useRef, type ReactNode } from 'react'
import { useAimant, useApparition, useHalo } from '../ui/effets'
import { Coins, Losange, TitreSection } from '../ui/ornements'

/** Lien en forme de bouton, avec effet magnétique : la zone cliquable reste fixe, seul le contenu bouge. */
function BoutonAimant({ href, principal, children }: { href: string; principal?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLAnchorElement>(null)
  useAimant(ref)
  return (
    <a ref={ref} href={href} className={'aimant' + (principal ? ' principal' : '')}>
      <span className="aimant-contenu">{children}</span>
    </a>
  )
}

/** Section qui apparaît en douceur à son entrée à l'écran ; ses cartes arrivent l'une après l'autre. */
function Apparition({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLElement>(null)
  useApparition(ref)
  return <section ref={ref} className={'apparition ' + className}>{children}</section>
}

export const SECTIONS = [
  { id: 'guides', nom: 'Guides', icone: Swords, texte: 'Fizz, Yone et Ahri : sorts, builds, combos, matchups.' },
  { id: 'dictionnaire', nom: 'Dictionnaire', icone: BookOpen, texte: `${dictionnaire.length} termes du jargon expliqués simplement.` },
  { id: 'catalogue', nom: 'Catalogue', icone: Library, texte: `${objets.length} objets, les runes et les sorts d'invocateur.` },
  { id: 'carte', nom: 'Carte', icone: Map, texte: `${zones.length} zones cliquables de la Faille.` },
  { id: 'progression', nom: 'Progression', icone: TrendingUp, texte: `${progression.length} étapes, des exercices et des scénarios de macro.` },
] as const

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
            Des guides clairs pour Fizz, Yone et Ahri, le vocabulaire du jeu, les objets, la carte et un parcours d'exercices pour passer de débutant à joueur solide.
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
          <CarteFaille onSelect={(id) => aller('carte', id)} nomZone={(id) => zones.find((z) => z.id === id)?.nom ?? id} />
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
      <TitreSection>Tes champions</TitreSection>
      <div className="grille grille-3">
        {champions.map((c, i) => <CarteChampion key={c.id} c={c} rang={i} />)}
      </div>
      </Apparition>
    </div>
  )
}
