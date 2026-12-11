import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Box, Map as IconeCarte, MousePointerClick } from 'lucide-react'
import { zones } from '../data'
import { ficheCarte } from '../data/carte3d'
import { aller, lien } from '../lib/router'
import { useEtatSession } from '../lib/stockage'
import { BoutonFavori, EnTeteSection } from '../ui/composants'
import { CarteFaille } from '../ui/CarteFaille'

import { Coins } from '../ui/ornements'

// La 3D (three.js + modèle) n'est chargée qu'en ouvrant la carte.
const Carte3D = lazy(() => import('../ui/Carte3D'))

export function Carte({ id }: { id?: string }) {
  const f = ficheCarte(id)
  const z = f?.zone
  const nomDe = (x: string) => ficheCarte(x)?.nom ?? x
  const [vue, setVue] = useEtatSession<'3d' | '2d'>('vue-carte', '3d')
  const [indisponible, setIndisponible] = useState(false)
  const en3d = vue === '3d' && !indisponible
  const panneau = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // Sur mobile, le détail est sous la carte : on l'amène dans la vue
    if (f && window.innerWidth <= 860) panneau.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [f?.id]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="page">
      <EnTeteSection surtitre="Section 4 · Carte" titre="La Faille, zone par zone">
        Touche un élément de la carte (tour, camp, monstre, brousse, voie…) pour savoir à quoi il sert et ce qu'il change pour toi au mid.
      </EnTeteSection>
      <div className="disposition-carte">
        <div className="carte-verre panneau-orne" style={{ padding: 10 }}>
          <Coins />
          <div className="ligne bascule-carte" role="group" aria-label="Type de carte">
            <button type="button" className={'puce-filtre' + (en3d ? ' actif' : '')} aria-pressed={en3d} onClick={() => setVue('3d')} disabled={indisponible}>
              <Box size={15} /> Vue 3D
            </button>
            <button type="button" className={'puce-filtre' + (!en3d ? ' actif' : '')} aria-pressed={!en3d} onClick={() => setVue('2d')}>
              <IconeCarte size={15} /> Vue 2D
            </button>
          </div>
          {en3d ? (
            <Suspense fallback={<div className="carte-3d"><div className="carte-3d-attente">Chargement de la carte 3D…</div></div>}>
              <Carte3D active={f?.id} onSelect={(x) => aller('carte', x)} nomDe={nomDe} onErreur={() => setIndisponible(true)} />
            </Suspense>
          ) : (
            <CarteFaille active={z?.id} onSelect={(zid) => aller('carte', zid)} nomZone={nomDe} />
          )}
          <p className="tres-discret" style={{ margin: '8px 6px 2px' }}>
            {en3d
              ? 'Modèle 3D original (fait par des fans), positions approximatives. Survole ou touche un élément.'
              : 'Carte schématique : proportions simplifiées.'}
            {indisponible && ' La 3D n’a pas pu s’afficher sur cet appareil : vue 2D à la place.'}
          </p>
        </div>
        <div aria-live="polite">
          {f && z ? (
            <div className="carte-verre" ref={panneau}>
              <div className="ligne" style={{ justifyContent: 'space-between' }}>
                <span className="ligne" style={{ gap: 6 }}>
                  <span className="etiquette laiton">{f.type}</span>
                  {f.equipe && <span className={'etiquette equipe-' + f.equipe}>Équipe {f.equipe}</span>}
                </span>
                <BoutonFavori cle={`zone:${z.id}`} libelle={z.nom} />
              </div>
              <h2 style={{ margin: '12px 0' }}>{f.nom}</h2>
              {f.detail && <p>{f.detail}</p>}
              {f.element && (
                <p className="tres-discret" style={{ marginTop: 0 }}>
                  Fait partie de : <a href={lien('carte', z.id)}>{z.nom}</a>
                </p>
              )}
              <p className={f.element ? 'discret' : undefined}>{z.description}</p>
              <h3 style={{ color: 'var(--cyan)' }}>Pour toi au mid</h3>
              <p className="discret">{z.conseilMid}</p>
              {z.apparition && (
                <p className="tres-discret" style={{ margin: 0 }}><strong>Apparition · </strong>{z.apparition}</p>
              )}
            </div>
          ) : (
            <div className="carte-verre ligne" style={{ gap: 12 }}>
              <MousePointerClick color="var(--laiton)" />
              <span className="discret">Choisis un élément sur la carte ou une zone dans la liste.</span>
            </div>
          )}
          <div className="ligne" style={{ gap: 6, marginTop: 16 }}>
            {zones.map((x) => (
              <a key={x.id} href={lien('carte', x.id)} className={'puce-filtre' + (x.id === z?.id && !f?.element ? ' actif' : '')}>{x.nom}</a>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
