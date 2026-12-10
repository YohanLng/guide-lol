import { ArrowRight, BookOpen, Library, Map, Swords, TrendingUp } from 'lucide-react'
import { champions, dictionnaire, objets, PATCH, progression, zones } from '../data'
import { lien } from '../lib/router'
import { CarteChampion } from './Guides'
import { useAvancement } from './Progression'
import { useProgression } from '../lib/stockage'
import { CarteFaille } from '../ui/CarteFaille'
import { aller } from '../lib/router'

export const SECTIONS = [
  { id: 'guides', nom: 'Guides', icone: Swords, texte: 'Fizz, Yone et Ahri : sorts, builds, combos, matchups.' },
  { id: 'dictionnaire', nom: 'Dictionnaire', icone: BookOpen, texte: `${dictionnaire.length} termes du jargon expliqués simplement.` },
  { id: 'catalogue', nom: 'Catalogue', icone: Library, texte: `${objets.length} objets : à quoi ils servent et quand les acheter.` },
  { id: 'carte', nom: 'Carte', icone: Map, texte: `${zones.length} zones cliquables de la Faille.` },
  { id: 'progression', nom: 'Progression', icone: TrendingUp, texte: `${progression.length} étapes, des exercices et des scénarios de macro.` },
] as const

export function Accueil() {
  const av = useAvancement()
  const { estFait } = useProgression()
  const prochaine = progression.find((e) => !estFait('etape:' + e.id))
  return (
    <div className="page">
      <section className="heros">
        <div>
          <div className="surtitre">Guide mid · patch {PATCH}</div>
          <h1>Progresse au mid, <span>une notion à la fois.</span></h1>
          <p className="discret" style={{ fontSize: '1.12rem', maxWidth: 560 }}>
            Des guides clairs pour Fizz, Yone et Ahri, le vocabulaire du jeu, les objets, la carte et un parcours d'exercices pour passer de débutant à joueur solide.
          </p>
          <div className="ligne" style={{ marginTop: 18 }}>
            <a className="bouton-icone" style={{ background: 'var(--laiton)', color: '#0b0e16', fontWeight: 650, borderColor: 'transparent' }} href={lien('progression', prochaine?.id ?? '')}>
              {av.etapesFaites === 0 ? 'Commencer le parcours' : prochaine ? `Reprendre : ${prochaine.titre}` : 'Revoir le parcours'} <ArrowRight size={16} />
            </a>
            <a className="bouton-icone" href={lien('guides')}>Voir les guides</a>
          </div>
          <div style={{ maxWidth: 360, marginTop: 22 }}>
            <div className="ligne" style={{ justifyContent: 'space-between' }}>
              <span className="tres-discret">Ta progression</span>
              <span className="tres-discret">{av.etapesFaites}/{av.total} étapes · {av.macroReussis}/{av.totalMacro} scénarios</span>
            </div>
            <div className="barre-progression" style={{ marginTop: 6 }}><div style={{ width: `${(av.etapesFaites / av.total) * 100}%` }} /></div>
          </div>
        </div>
        <div className="heros-visuel carte-verre" style={{ padding: 10, transform: 'rotate(2deg)' }}>
          <CarteFaille onSelect={(id) => aller('carte', id)} nomZone={(id) => zones.find((z) => z.id === id)?.nom ?? id} />
        </div>
      </section>

      <h2>Les cinq sections</h2>
      <div className="grille grille-4" style={{ marginBottom: 34 }}>
        {SECTIONS.map((s) => (
          <a key={s.id} className="tuile" href={lien(s.id)}>
            <s.icone size={24} color="var(--laiton)" />
            <h3 style={{ margin: '12px 0 4px' }}>{s.nom}</h3>
            <p className="discret" style={{ margin: 0, fontSize: '0.9rem' }}>{s.texte}</p>
          </a>
        ))}
      </div>

      <h2>Tes champions</h2>
      <div className="grille grille-3">
        {champions.map((c) => <CarteChampion key={c.id} c={c} />)}
      </div>
    </div>
  )
}
