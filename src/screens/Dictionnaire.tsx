import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { dictionnaire, type TermeDictionnaire } from '../data'
import { lien } from '../lib/router'
import { normaliser } from '../lib/texte'
import { BandeauCouverture, BoutonFavori, EnTeteSection, Fil } from '../ui/composants'
import { NonTrouve } from './NonTrouve'

const CATEGORIES = ['Toutes', ...Array.from(new Set(dictionnaire.map((t) => t.categorie)))]

export function Dictionnaire() {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('Toutes')
  const liste = useMemo(() => {
    const n = normaliser(q)
    return dictionnaire
      .filter((t) => cat === 'Toutes' || t.categorie === cat)
      .filter((t) => !n || normaliser(t.terme + ' ' + t.definition).includes(n))
      .sort((a, b) => a.terme.localeCompare(b.terme, 'fr'))
  }, [q, cat])
  return (
    <div className="page">
      <EnTeteSection surtitre="Section 2 · Dictionnaire" titre="Le jargon, en clair">
        {dictionnaire.length} termes que tu entendras en partie, expliqués simplement avec un exemple côté mid.
      </EnTeteSection>
      <BandeauCouverture section="dictionnaire" />
      <div className="champ-icone" style={{ marginBottom: 14 }}>
        <Search size={18} />
        <input className="champ" placeholder="Filtrer : freeze, roam, prime…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Filtrer le dictionnaire" />
      </div>
      <div className="ligne" style={{ marginBottom: 20, gap: 6 }}>
        {CATEGORIES.map((c) => (
          <button key={c} className={'puce-filtre' + (cat === c ? ' actif' : '')} onClick={() => setCat(c)} aria-pressed={cat === c}>{c}</button>
        ))}
      </div>
      {liste.length === 0 && <p className="discret">Aucun terme ne correspond.</p>}
      <div className="grille grille-2">
        {liste.map((t) => <TuileTerme key={t.id} t={t} />)}
      </div>
    </div>
  )
}

function TuileTerme({ t }: { t: TermeDictionnaire }) {
  return (
    <a className="tuile" href={lien('dictionnaire', t.id)}>
      <div className="ligne" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h3 style={{ margin: 0 }}>{t.terme}</h3>
          <span className="tres-discret">{t.categorie}</span>
        </div>
        <BoutonFavori cle={`terme:${t.id}`} libelle={t.terme} />
      </div>
      <p className="discret" style={{ margin: '8px 0 0', fontSize: '0.93rem' }}>{t.definition}</p>
    </a>
  )
}

export function FicheTerme({ id }: { id: string }) {
  const t = dictionnaire.find((x) => x.id === id)
  if (!t) return <NonTrouve quoi="ce terme" />
  const voir = (t.voirAussi ?? []).map((v) => dictionnaire.find((x) => x.id === v)).filter(Boolean) as TermeDictionnaire[]
  return (
    <div className="page" style={{ maxWidth: 820 }}>
      <Fil elements={[['Dictionnaire', lien('dictionnaire')], [t.terme]]} />
      <div className="carte-verre">
        <div className="ligne" style={{ justifyContent: 'space-between' }}>
          <span className="etiquette laiton">{t.categorie}</span>
          <BoutonFavori cle={`terme:${t.id}`} libelle={t.terme} />
        </div>
        <h1 style={{ margin: '14px 0' }}>{t.terme}</h1>
        <p style={{ fontSize: '1.1rem' }}>{t.definition}</p>
        {t.exemple && (
          <p className="discret" style={{ borderLeft: '3px solid var(--laiton)', paddingLeft: 14, margin: '16px 0 0' }}>
            <strong>Exemple · </strong>{t.exemple}
          </p>
        )}
      </div>
      {voir.length > 0 && (
        <>
          <h3 style={{ marginTop: 26 }}>Voir aussi</h3>
          <div className="ligne">{voir.map((v) => <a key={v.id} className="etiquette cyan" href={lien('dictionnaire', v.id)}>{v.terme}</a>)}</div>
        </>
      )}
    </div>
  )
}
