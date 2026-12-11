import { useMemo } from 'react'
import { useEtatSession } from '../lib/stockage'
import { Search } from 'lucide-react'
import { champions, objets, PATCH, type Objet } from '../data'
import { lien } from '../lib/router'
import { normaliser } from '../lib/texte'
import { BandeauCouverture, BoutonFavori, EnTeteSection, Fil } from '../ui/composants'
import { IconeObjet } from '../ui/visuels'
import { NonTrouve } from './NonTrouve'
import { ListeRunes, ListeSorts, OngletsCatalogue } from './CatalogueRunes'

const CATS = ['Tous', ...Array.from(new Set(objets.map((o) => o.categorie)))]

export function Catalogue({ onglet = 'objets' }: { onglet?: 'objets' | 'runes' | 'sorts' }) {
  const [q, setQ] = useEtatSession<string>('cat-q', '')
  const [cat, setCat] = useEtatSession<string>('cat-cat', 'Tous')
  const [champ, setChamp] = useEtatSession<string>('cat-champ', '')
  const [tri, setTri] = useEtatSession<'nom' | 'cout'>('cat-tri', 'nom')
  const liste = useMemo(() => {
    const n = normaliser(q)
    return objets
      .filter((o) => cat === 'Tous' || o.categorie === cat)
      .filter((o) => !champ || (o.champions ?? []).includes(champ))
      .filter((o) => !n || normaliser([o.nom, o.effet, o.pourQui, ...o.stats].join(' ')).includes(n))
      .sort((a, b) => (tri === 'cout' ? b.cout - a.cout : a.nom.localeCompare(b.nom, 'fr')))
  }, [q, cat, champ, tri])
  return (
    <div className="page">
      <EnTeteSection surtitre="Section 3 · Catalogue" titre={onglet === 'objets' ? 'Objets du mid' : onglet === 'runes' ? 'Runes' : "Sorts d'invocateur"}>
        {onglet === 'objets' && <>Ce que fait chaque objet, pour qui, et surtout quand l'acheter. Patch de référence {PATCH}.</>}
        {onglet === 'runes' && <>Les clés de voûte et les runes utiles au mid, arbre par arbre. Les pages complètes sont dans chaque guide.</>}
        {onglet === 'sorts' && <>Les deux sorts que tu choisis avant la partie, et lequel prendre au mid.</>}
      </EnTeteSection>
      <BandeauCouverture section="catalogue" />
      <OngletsCatalogue actif={onglet} />
      {onglet === 'runes' && <ListeRunes />}
      {onglet === 'sorts' && <ListeSorts />}
      {onglet === 'objets' && (<>
      <div className="champ-icone" style={{ marginBottom: 14 }}>
        <Search size={18} />
        <input className="champ" placeholder="Filtrer : pénétration, bouclier, Zhonya…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Filtrer le catalogue" />
      </div>
      <div className="ligne" style={{ marginBottom: 10, gap: 6 }}>
        {CATS.map((c) => (
          <button key={c} className={'puce-filtre' + (cat === c ? ' actif' : '')} onClick={() => setCat(c)} aria-pressed={cat === c}>{c}</button>
        ))}
      </div>
      <div className="ligne" style={{ marginBottom: 20, gap: 6 }}>
        <span className="tres-discret">Champion :</span>
        <button className={'puce-filtre' + (champ === '' ? ' actif' : '')} aria-pressed={champ === ''} onClick={() => setChamp('')}>Tous</button>
        {champions.map((c) => (
          <button key={c.id} className={'puce-filtre' + (champ === c.id ? ' actif' : '')} aria-pressed={champ === c.id} onClick={() => setChamp(c.id)}>{c.nom}</button>
        ))}
        <span className="tres-discret" style={{ marginLeft: 12 }}>Tri :</span>
        <button className={'puce-filtre' + (tri === 'nom' ? ' actif' : '')} aria-pressed={tri === 'nom'} onClick={() => setTri('nom')}>Nom</button>
        <button className={'puce-filtre' + (tri === 'cout' ? ' actif' : '')} aria-pressed={tri === 'cout'} onClick={() => setTri('cout')}>Coût</button>
      </div>
      <p className="tres-discret">{liste.length} objet{liste.length > 1 ? 's' : ''}</p>
      <div className="grille grille-3">
        {liste.map((o) => <TuileObjet key={o.id} o={o} />)}
      </div>
      </>)}
    </div>
  )
}

function TuileObjet({ o }: { o: Objet }) {
  return (
    <div className="tuile-cadre">
    <a className="tuile" href={lien('catalogue', o.id)}>
      <div className="ligne" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}>
        <IconeObjet nom={o.nom} categorie={o.categorie} riot={o.riot} taille={52} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 style={{ margin: 0 }}>{o.nom}</h3>
          <span className="tres-discret">{o.categorie} · {o.cout} or</span>
        </div>
      </div>
      <p className="discret" style={{ margin: '10px 0 0', fontSize: '0.9rem' }}>{o.effet}</p>
    </a>
    <BoutonFavori cle={`objet:${o.id}`} libelle={o.nom} />
    </div>
  )
}

export function FicheObjet({ id }: { id: string }) {
  const o = objets.find((x) => x.id === id)
  if (!o) return <NonTrouve quoi="cet objet" />
  const utilisePar = champions.filter((c) => c.builds.some((b) => [...b.objetsDepart, ...b.objetsCoeur, b.bottes, ...b.situationnels].includes(o.id)))
  return (
    <div className="page" style={{ maxWidth: 860 }}>
      <Fil elements={[['Catalogue', lien('catalogue')], [o.nom]]} />
      <div className="carte-verre">
        <div className="ligne" style={{ alignItems: 'flex-start', flexWrap: 'nowrap', gap: 16 }}>
          <IconeObjet nom={o.nom} categorie={o.categorie} riot={o.riot} taille={72} prioritaire />
          <div style={{ flex: 1 }}>
            <h1 style={{ marginBottom: 6 }}>{o.nom}</h1>
            <div className="ligne"><span className="etiquette laiton">{o.categorie}</span><span className="etiquette">{o.cout} or (indicatif)</span></div>
          </div>
          <BoutonFavori cle={`objet:${o.id}`} libelle={o.nom} />
        </div>
        <div className="ligne" style={{ margin: '18px 0', gap: 6 }}>{o.stats.map((s) => <span key={s} className="etiquette cyan">{s}</span>)}</div>
        <h3>Effet</h3>
        <p className="discret">{o.effet}</p>
        <h3>Pour qui</h3>
        <p className="discret">{o.pourQui}</p>
        <h3>Quand l'acheter</h3>
        <p className="discret" style={{ margin: 0 }}>{o.quandAcheter}</p>
      </div>
      {utilisePar.length > 0 && (
        <>
          <h3 style={{ marginTop: 24 }}>Dans les guides</h3>
          <div className="ligne">{utilisePar.map((c) => <a key={c.id} className="etiquette laiton" href={lien('guides', c.id, 'build')}>{c.nom}</a>)}</div>
        </>
      )}
      <p className="tres-discret" style={{ marginTop: 24 }}>Statistiques et coût indicatifs (patch {PATCH}) : la boutique en jeu fait foi.</p>
    </div>
  )
}
