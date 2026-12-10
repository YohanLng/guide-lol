import { useEffect, useRef } from 'react'
import { MousePointerClick } from 'lucide-react'
import { zones } from '../data'
import { aller, lien } from '../lib/router'
import { BoutonFavori, EnTeteSection } from '../ui/composants'
import { CarteFaille } from '../ui/CarteFaille'

import { Coins } from '../ui/ornements'

export function Carte({ id }: { id?: string }) {
  const z = zones.find((x) => x.id === id)
  const nomZone = (zid: string) => zones.find((x) => x.id === zid)?.nom ?? zid
  const panneau = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // Sur mobile, le détail est sous la carte : on l'amène dans la vue
    if (z && window.innerWidth <= 860) panneau.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [z])
  return (
    <div className="page">
      <EnTeteSection surtitre="Section 4 · Carte" titre="La Faille, zone par zone">
        Touche une zone de la carte pour savoir à quoi elle sert et ce qu'elle change pour toi au mid.
      </EnTeteSection>
      <div className="disposition-carte">
        <div className="carte-verre panneau-orne" style={{ padding: 10 }}>
          <Coins />
          <CarteFaille active={z?.id} onSelect={(zid) => aller('carte', zid)} nomZone={nomZone} />
          <p className="tres-discret" style={{ margin: '8px 6px 2px' }}>Carte schématique : proportions simplifiées.</p>
        </div>
        <div aria-live="polite">
          {z ? (
            <div className="carte-verre" ref={panneau}>
              <div className="ligne" style={{ justifyContent: 'space-between' }}>
                <span className="etiquette laiton">{z.type}</span>
                <BoutonFavori cle={`zone:${z.id}`} libelle={z.nom} />
              </div>
              <h2 style={{ margin: '12px 0' }}>{z.nom}</h2>
              <p>{z.description}</p>
              <h3 style={{ color: 'var(--cyan)' }}>Pour toi au mid</h3>
              <p className="discret">{z.conseilMid}</p>
              {z.apparition && (
                <p className="tres-discret" style={{ margin: 0 }}><strong>Apparition · </strong>{z.apparition}</p>
              )}
            </div>
          ) : (
            <div className="carte-verre ligne" style={{ gap: 12 }}>
              <MousePointerClick color="var(--laiton)" />
              <span className="discret">Choisis une zone sur la carte ou dans la liste.</span>
            </div>
          )}
          <div className="ligne" style={{ gap: 6, marginTop: 16 }}>
            {zones.map((x) => (
              <a key={x.id} href={lien('carte', x.id)} className={'puce-filtre' + (x.id === z?.id ? ' actif' : '')}>{x.nom}</a>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
