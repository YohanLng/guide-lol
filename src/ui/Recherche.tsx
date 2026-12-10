import { useEffect, useMemo, useRef, useState } from 'react'
import { Search } from 'lucide-react'
import { chercher } from '../lib/recherche'
import { indexRecherche } from '../lib/index-recherche'

export function Recherche({ onFermer }: { onFermer: () => void }) {
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const champ = useRef<HTMLInputElement>(null)
  const resultats = useMemo(() => chercher(indexRecherche(), q), [q])
  useEffect(() => {
    const avant = document.activeElement as HTMLElement | null
    champ.current?.focus()
    return () => avant?.focus?.() // rend le focus au bouton d'origine
  }, [])
  const liste = useRef<HTMLDivElement>(null)
  useEffect(() => {
    liste.current?.querySelector('.selection')?.scrollIntoView({ block: 'nearest' })
  }, [sel])
  useEffect(() => setSel(0), [q])
  const ouvrir = (href: string) => {
    window.location.hash = href.slice(1)
    onFermer()
  }
  return (
    <div className="voile" onClick={onFermer} role="dialog" aria-modal="true" aria-label="Recherche" onKeyDown={(e) => e.key === 'Escape' && onFermer()}>
      <div className="palette" onClick={(e) => e.stopPropagation()}>
        <div className="champ-icone">
          <Search size={20} />
          <input
            ref={champ}
            className="champ"
            placeholder="Chercher un champion, un matchup, un terme, un objet…"
            value={q}
            aria-label="Rechercher dans le guide"
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onFermer()
              if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.max(0, Math.min(s + 1, resultats.length - 1))) }
              if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)) }
              if (e.key === 'Enter' && resultats[sel]) { e.preventDefault(); ouvrir(resultats[sel].lien) }
            }}
          />
        </div>
        <div className="palette-resultats" data-testid="resultats-recherche" ref={liste}>
          {q && resultats.length === 0 && <p className="discret" style={{ padding: 14 }}>Aucun résultat pour « {q} ».</p>}
          {!q && <p className="tres-discret" style={{ padding: 14 }}>Exemples : « zed », « freeze », « zhonya », « baron », « vague ».</p>}
          {resultats.map((r, i) => (
            <a key={r.lien + i} href={r.lien} className={'resultat' + (i === sel ? ' selection' : '')} onClick={onFermer} onMouseEnter={() => setSel(i)}>
              <span className="type">{r.type}</span>
              <span style={{ minWidth: 0 }}>
                <strong>{r.titre}</strong>
                <div className="tres-discret" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.sousTitre}</div>
              </span>
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
