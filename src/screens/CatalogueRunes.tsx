import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { imageArbre, imageRune } from '../data/icones'
import { couleurArbre } from '../ui/runes'
import { IconeInvocateur, ImageJeu } from '../ui/visuels'
import { champions, runes, sortsInvocateur, type Rune } from '../data'
import { lien } from '../lib/router'
import { normaliser } from '../lib/texte'

const ARBRES: Rune['arbre'][] = ['Précision', 'Domination', 'Sorcellerie', 'Volonté', 'Inspiration']

export function OngletsCatalogue({ actif }: { actif: 'objets' | 'runes' | 'sorts' }) {
  return (
    <nav className="onglets" aria-label="Parties du catalogue">
      <a href={lien('catalogue')} className={actif === 'objets' ? 'actif' : ''}>Objets</a>
      <a href={lien('catalogue', 'runes')} className={actif === 'runes' ? 'actif' : ''}>Runes</a>
      <a href={lien('catalogue', 'sorts')} className={actif === 'sorts' ? 'actif' : ''}>Sorts d'invocateur</a>
    </nav>
  )
}

export function ListeRunes() {
  const [q, setQ] = useState('')
  const [arbre, setArbre] = useState<string>('Tous')
  const liste = useMemo(() => {
    const n = normaliser(q)
    return runes.filter((r) => (arbre === 'Tous' || r.arbre === arbre) && (!n || normaliser(r.nom + ' ' + r.effet).includes(n)))
  }, [q, arbre])
  return (
    <>
      <div className="champ-icone" style={{ marginBottom: 14 }}>
        <Search size={18} />
        <input className="champ" placeholder="Filtrer les runes : électrocution, mana…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Filtrer les runes" />
      </div>
      <div className="ligne" style={{ marginBottom: 20, gap: 6 }}>
        {['Tous', ...ARBRES].map((a) => (
          <button key={a} className={'puce-filtre' + (arbre === a ? ' actif' : '')} onClick={() => setArbre(a)} aria-pressed={arbre === a}>{a}</button>
        ))}
      </div>
      {ARBRES.filter((a) => arbre === 'Tous' || a === arbre).map((a) => {
        const lot = liste.filter((r) => r.arbre === a)
        if (!lot.length) return null
        return (
          <section key={a} style={{ marginBottom: 24 }}>
            <h2 className="ligne titre-arbre" style={{ color: couleurArbre[a] }}><ImageJeu url={imageArbre(a)} nom={a} taille={34} forme="rond" className="arbre" /> {a}</h2>
            <div className="grille grille-3">
              {lot.map((r) => (
                <div key={r.id} id={'rune-' + r.id} className="tuile">
                  <div className="ligne" style={{ gap: 12, flexWrap: 'nowrap' }}>
                    <span className={'rune-pion choisie' + (r.rang === 'Clé de voûte' ? ' cle' : '')} style={{ ['--arbre' as string]: couleurArbre[a] }}>
                      <ImageJeu url={imageRune(r.nom)} nom={r.nom} taille={r.rang === 'Clé de voûte' ? 56 : 42} forme="rond" />
                    </span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <h3 style={{ margin: 0, color: r.rang === 'Clé de voûte' ? couleurArbre[a] : undefined }}>{r.nom}</h3>
                      <span className="etiquette" style={{ marginTop: 4 }}>{r.rang}</span>
                    </div>
                  </div>
                  <p className="discret" style={{ margin: '8px 0', fontSize: '0.92rem' }}>{r.effet}</p>
                  <p className="tres-discret" style={{ margin: 0 }}>{r.pourQui}</p>
                  {r.champions && r.champions.length > 0 && (
                    <div className="ligne" style={{ marginTop: 10, gap: 6 }}>
                      {r.champions.map((c) => <a key={c} className="etiquette laiton" href={lien('guides', c, 'build')}>{champions.find((x) => x.id === c)?.nom ?? c}</a>)}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )
      })}
      {liste.length === 0 && <p className="discret">Aucune rune ne correspond.</p>}
    </>
  )
}

export function ListeSorts() {
  return (
    <div className="grille grille-2">
      {sortsInvocateur.map((s) => (
        <div key={s.id} id={'sort-' + s.id} className="carte-verre">
          <div className="ligne" style={{ justifyContent: 'space-between' }}>
            <h3 className="ligne" style={{ margin: 0, gap: 12 }}><IconeInvocateur nom={s.nom} taille={48} /> {s.nom}</h3>
            {s.recharge && <span className="etiquette">Recharge {s.recharge}</span>}
          </div>
          <p style={{ margin: '10px 0' }}>{s.effet}</p>
          <p className="discret" style={{ margin: '0 0 6px' }}><strong>Quand le prendre · </strong>{s.quand}</p>
          <p className="discret" style={{ margin: 0 }}><strong>Conseil · </strong>{s.conseil}</p>
        </div>
      ))}
    </div>
  )
}
