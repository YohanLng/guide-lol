import { useEffect, useState } from 'react'
import { Search, Star } from 'lucide-react'
import { PATCH } from '../data'
import { lien, useRoute } from '../lib/router'
import { useFavoris } from '../lib/stockage'
import { Accueil, SECTIONS } from '../screens/Accueil'
import { Catalogue, FicheObjet } from '../screens/Catalogue'
import { Carte } from '../screens/Carte'
import { Carnet } from '../screens/Carnet'
import { Dictionnaire, FicheTerme } from '../screens/Dictionnaire'
import { Favoris } from '../screens/Favoris'
import { GuideChampion, ListeGuides } from '../screens/Guides'
import { NonTrouve } from '../screens/NonTrouve'
import { Etape, Macro, Progression } from '../screens/Progression'
import { Recherche } from '../ui/Recherche'
import { Logo } from '../ui/visuels'

function Ecran({ route }: { route: string[] }) {
  const [s, a, b, c] = route
  switch (s) {
    case undefined: return <Accueil />
    case 'guides': return a ? <GuideChampion id={a} onglet={b} cible={c} /> : <ListeGuides />
    case 'dictionnaire': return a ? <FicheTerme id={a} /> : <Dictionnaire />
    case 'catalogue':
      if (a === 'runes' || a === 'sorts') return <Catalogue onglet={a} />
      return a ? <FicheObjet id={a} /> : <Catalogue />
    case 'carte': return <Carte id={a} />
    case 'progression':
      if (a === 'macro') return <Macro id={b} />
      if (a === 'carnet') return <Carnet />
      return a ? <Etape id={a} /> : <Progression />
    case 'favoris': return <Favoris />
  }
  return <NonTrouve />
}

export function App() {
  const route = useRoute()
  const [recherche, setRecherche] = useState(false)
  const { favoris } = useFavoris()
  useEffect(() => {
    const clavier = (e: KeyboardEvent) => {
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !(e.target instanceof HTMLInputElement))) {
        e.preventDefault()
        setRecherche(true)
      }
    }
    window.addEventListener('keydown', clavier)
    return () => window.removeEventListener('keydown', clavier)
  }, [])
  useEffect(() => {
    document.title = route[0] ? `${SECTIONS.find((x) => x.id === route[0])?.nom ?? 'Favoris'} · Guide LoL` : 'Guide LoL · mid'
  }, [route])
  const section = route[0]
  return (
    <>
      <a href="#contenu" className="tres-discret" style={{ position: 'absolute', left: -9999 }}>Aller au contenu</a>
      <header className="entete">
        <div className="entete-int">
          <a className="logo" href={lien()} aria-label="Accueil du Guide LoL"><Logo /> Guide LoL</a>
          <nav className="nav-haut" aria-label="Sections">
            {SECTIONS.map((x) => <a key={x.id} href={lien(x.id)} className={section === x.id ? 'actif' : ''}>{x.nom}</a>)}
          </nav>
          <div className="entete-actions">
            <button className="bouton-icone" onClick={() => setRecherche(true)} aria-label="Rechercher" data-testid="ouvrir-recherche">
              <Search size={17} /><span className="libelle">Rechercher</span><kbd>Ctrl K</kbd>
            </button>
            <a className="bouton-icone" href={lien('favoris')} aria-label={`Favoris (${favoris.length})`} style={section === 'favoris' ? { color: 'var(--laiton)' } : undefined}>
              <Star size={17} />{favoris.length > 0 && <span style={{ fontSize: '.8rem' }}>{favoris.length}</span>}
            </a>
          </div>
        </div>
      </header>
      <main id="contenu" key={route.join('/')}>
        <Ecran route={route} />
      </main>
      <footer className="pied">
        Guide LoL · patch de référence {PATCH} · valeurs indicatives, le jeu fait foi.<br />
        Guide de fan non officiel. League of Legends est une marque de Riot Games, Inc. ; ce site n'est ni approuvé ni sponsorisé par Riot Games. Visuels originaux (aucune image du jeu).
      </footer>
      <nav className="nav-bas" aria-label="Sections (mobile)">
        {SECTIONS.map((x) => (
          <a key={x.id} href={lien(x.id)} className={section === x.id ? 'actif' : ''}>
            <x.icone size={21} />{x.nom}
          </a>
        ))}
      </nav>
      {recherche && <Recherche onFermer={() => setRecherche(false)} />}
    </>
  )
}
