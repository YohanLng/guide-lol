import { useEffect, useRef, useState } from 'react'
import { Search, Star } from 'lucide-react'
import { PATCH, champions, dictionnaire, objets, progression, zones } from '../data'
import { lien, useRoute } from '../lib/router'
import { useFavoris } from '../lib/stockage'
import { Accueil, SECTIONS } from '../screens/Accueil'
import { Catalogue, FicheObjet } from '../screens/Catalogue'
import { Carte } from '../screens/Carte'
import { Carnet } from '../screens/Carnet'
import { Dictionnaire, FicheTerme } from '../screens/Dictionnaire'
import { Favoris, resoudreFavori } from '../screens/Favoris'
import { GuideChampion, ListeGuides } from '../screens/Guides'
import { NonTrouve } from '../screens/NonTrouve'
import { Etape, Macro, Progression } from '../screens/Progression'
import { Recherche } from '../ui/Recherche'
import { Logo } from '../ui/visuels'
import { Separateur } from '../ui/ornements'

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

function titrePage([s, a, b, c]: string[]): string {
  const fin = ' · Guide LoL'
  if (!s) return 'Guide LoL · mid'
  if (s === 'guides' && a) {
    const ch = champions.find((x) => x.id === a)
    if (!ch) return 'Introuvable' + fin
    return (b === 'matchups' && c ? `${ch.nom} contre ${c}` : `${ch.nom} mid`) + fin
  }
  if (s === 'dictionnaire' && a) return (dictionnaire.find((x) => x.id === a)?.terme ?? 'Introuvable') + fin
  if (s === 'catalogue' && a && a !== 'runes' && a !== 'sorts') return (objets.find((x) => x.id === a)?.nom ?? 'Introuvable') + fin
  if (s === 'carte' && a) return (zones.find((x) => x.id === a)?.nom ?? 'Carte') + fin
  if (s === 'progression' && a && a !== 'macro' && a !== 'carnet') return (progression.find((x) => x.id === a)?.titre ?? 'Introuvable') + fin
  if (s === 'favoris') return 'Favoris' + fin
  return (SECTIONS.find((x) => x.id === s)?.nom ?? 'Introuvable') + fin
}

export function App() {
  const route = useRoute()
  const [recherche, setRecherche] = useState(false)
  const { favoris } = useFavoris()
  useEffect(() => {
    const clavier = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      const saisie = !!t && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName))
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !saisie && !e.ctrlKey && !e.metaKey && !e.altKey)) {
        e.preventDefault()
        setRecherche(true)
      }
    }
    window.addEventListener('keydown', clavier)
    return () => window.removeEventListener('keydown', clavier)
  }, [])
  useEffect(() => {
    document.title = titrePage(route)
  }, [route])
  const section = route[0]
  const principal = useRef<HTMLElement>(null)
  const nbFavoris = favoris.filter((f) => resoudreFavori(f)).length
  const cleEcran = section === 'carte' ? 'carte' : route.join('/')
  return (
    <>
      <a href="#/" className="evitement" onClick={(e) => { e.preventDefault(); principal.current?.focus() }}>Aller au contenu</a>
      <header className="entete">
        <span className="entete-filet" aria-hidden="true" />
        <div className="entete-int">
          <a className="logo" href={lien()} aria-label="Accueil du Guide LoL"><Logo /> Guide LoL</a>
          <nav className="nav-haut" aria-label="Sections">
            {SECTIONS.map((x) => <a key={x.id} href={lien(x.id)} className={section === x.id ? 'actif' : ''}>{x.nom}</a>)}
          </nav>
          <div className="entete-actions">
            <button className="bouton-icone" onClick={() => setRecherche(true)} aria-label="Rechercher" data-testid="ouvrir-recherche">
              <Search size={17} /><span className="libelle">Rechercher</span><kbd>Ctrl K</kbd>
            </button>
            <a className="bouton-icone" href={lien('favoris')} aria-label={`Favoris (${nbFavoris})`} style={section === 'favoris' ? { color: 'var(--laiton)' } : undefined}>
              <Star size={17} />{nbFavoris > 0 && <span style={{ fontSize: '.8rem' }}>{nbFavoris}</span>}
            </a>
          </div>
        </div>
      </header>
      <main id="contenu" ref={principal} tabIndex={-1} style={{ outline: 'none' }} key={cleEcran}>
        <Ecran route={route} />
      </main>
      <footer className="pied">
        <Separateur className="pied-orn" />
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
