import { useState } from 'react'
import { NotebookPen, Trash2 } from 'lucide-react'
import { champions } from '../data'
import { lien } from '../lib/router'
import { usePersistant } from '../lib/stockage'
import { EnTeteSection, Fil } from '../ui/composants'

export interface Partie {
  id: string
  date: string // AAAA-MM-JJ, date locale
  champion: string
  adversaire: string
  resultat: 'Victoire' | 'Défaite'
  mortsEvitables: number
  vaguesPerdues: number
  cs10?: number
  note: string
}

const AUCUNE: Partie[] = []
function lireParties(brut: string | null): Partie[] | null {
  if (brut === null) return null
  try {
    const v: unknown = JSON.parse(brut)
    if (!Array.isArray(v)) return null
    return v.filter((p): p is Partie => !!p && typeof p === 'object' && typeof (p as Partie).id === 'string' && typeof (p as Partie).mortsEvitables === 'number' && typeof (p as Partie).vaguesPerdues === 'number')
  } catch {
    return null
  }
}

const aujourdHui = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const vide = (): Omit<Partie, 'id'> => ({ date: aujourdHui(), champion: champions[0].id, adversaire: '', resultat: 'Victoire', mortsEvitables: 0, vaguesPerdues: 0, note: '' })

export function Carnet() {
  const [parties, setParties] = usePersistant<Partie[]>('carnet', AUCUNE, lireParties)
  const [f, setF] = useState(vide)
  const [aSupprimer, setASupprimer] = useState<string | null>(null)
  const recentes = parties.slice(0, 10)
  const moyenne = (k: 'mortsEvitables' | 'vaguesPerdues') =>
    recentes.length ? (recentes.reduce((s, p) => s + p[k], 0) / recentes.length).toFixed(1) : '–'
  const champ = (label: string, el: React.ReactNode) => (
    <label style={{ display: 'grid', gap: 4, fontSize: '0.85rem' }} className="discret">{label}{el}</label>
  )
  const style = { height: 44, borderRadius: 12, background: 'var(--surface)', border: '1px solid var(--bord)', color: 'var(--texte)', padding: '0 12px', fontSize: 16 }
  return (
    <div className="page" style={{ maxWidth: 900 }}>
      <Fil elements={[['Progression', lien('progression')], ['Carnet de parties']]} />
      <EnTeteSection surtitre="Progression · Carnet" titre="Carnet de parties">
        Après chaque partie, note tes morts évitables et tes vagues perdues. Le but : voir ces deux chiffres baisser. Gardé sur cet appareil.
      </EnTeteSection>
      <div className="grille stats-carnet" style={{ marginBottom: 20 }}>
        <div className="carte-verre" style={{ padding: 14 }}><div className="tres-discret">Parties notées</div><div style={{ fontSize: '1.6rem', fontWeight: 750 }}>{parties.length}</div></div>
        <div className="carte-verre" style={{ padding: 14 }}><div className="tres-discret">Morts évitables (moy. 10 dern.)</div><div style={{ fontSize: '1.6rem', fontWeight: 750, color: 'var(--rouge)' }}>{moyenne('mortsEvitables')}</div></div>
        <div className="carte-verre" style={{ padding: 14 }}><div className="tres-discret">Vagues perdues (moy. 10 dern.)</div><div style={{ fontSize: '1.6rem', fontWeight: 750, color: 'var(--laiton)' }}>{moyenne('vaguesPerdues')}</div></div>
      </div>
      <form
        className="carte-verre"
        style={{ display: 'grid', gap: 12, marginBottom: 22 }}
        onSubmit={(e) => {
          e.preventDefault()
          setParties((l) => [{ ...f, id: Date.now().toString(36) }, ...l])
          setF({ ...vide(), champion: f.champion })
        }}
      >
        <h3 className="ligne" style={{ margin: 0 }}><NotebookPen size={18} color="var(--laiton)" /> Nouvelle partie</h3>
        <div className="grille grille-3" style={{ gap: 12 }}>
          {champ('Date', <input type="date" style={style} value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} />)}
          {champ('Champion', <select style={style} value={f.champion} onChange={(e) => setF({ ...f, champion: e.target.value })}>{champions.map((c) => <option key={c.id} value={c.id}>{c.nom}</option>)}</select>)}
          {champ('Adversaire', <input style={style} value={f.adversaire} placeholder="ex. Zed" onChange={(e) => setF({ ...f, adversaire: e.target.value })} />)}
          {champ('Résultat', <select style={style} value={f.resultat} onChange={(e) => setF({ ...f, resultat: e.target.value as Partie['resultat'] })}><option>Victoire</option><option>Défaite</option></select>)}
          {champ('Morts évitables', <input type="number" min={0} max={30} style={style} value={f.mortsEvitables} onChange={(e) => setF({ ...f, mortsEvitables: Math.max(0, Number(e.target.value) || 0) })} />)}
          {champ('Vagues perdues', <input type="number" min={0} max={60} style={style} value={f.vaguesPerdues} onChange={(e) => setF({ ...f, vaguesPerdues: Math.max(0, Number(e.target.value) || 0) })} />)}
        </div>
        {champ('Ce que je retiens', <textarea style={{ ...style, height: 80, padding: 12, fontFamily: 'inherit' }} value={f.note} placeholder="ex. mort à 7 min : j'ai poussé sans voir le jungler" onChange={(e) => setF({ ...f, note: e.target.value })} />)}
        <button type="submit" className="bouton-icone" style={{ justifySelf: 'start', background: 'var(--laiton)', color: '#0b0e16', fontWeight: 650, borderColor: 'transparent' }}>Enregistrer la partie</button>
      </form>
      {parties.length === 0 && <p className="discret">Aucune partie notée pour l'instant.</p>}
      <div className="grille" style={{ gap: 8 }}>
        {parties.map((p) => (
          <div key={p.id} className="tuile ligne" style={{ alignItems: 'flex-start', padding: 14 }}>
            <div style={{ flex: 1, minWidth: 200 }}>
              <div className="ligne">
                <strong>{champions.find((c) => c.id === p.champion)?.nom ?? p.champion}{p.adversaire ? ` contre ${p.adversaire}` : ''}</strong>
                <span className={'etiquette ' + (p.resultat === 'Victoire' ? 'vert' : 'rouge')}>{p.resultat}</span>
                <span className="tres-discret">{p.date}</span>
              </div>
              <div className="tres-discret" style={{ marginTop: 4 }}>{p.mortsEvitables} mort(s) évitable(s) · {p.vaguesPerdues} vague(s) perdue(s)</div>
              {p.note && <p className="discret" style={{ margin: '6px 0 0' }}>{p.note}</p>}
            </div>
            <button
              className="bouton-icone"
              aria-label={aSupprimer === p.id ? 'Confirmer la suppression de cette partie' : 'Supprimer cette partie'}
              onClick={() => {
                if (aSupprimer !== p.id) return setASupprimer(p.id)
                setParties((l) => l.filter((x) => x.id !== p.id))
                setASupprimer(null)
              }}
            >
              <Trash2 size={15} />{aSupprimer === p.id && <span>Confirmer</span>}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
