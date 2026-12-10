import { useState } from 'react'
import { Star, Trash2 } from 'lucide-react'
import { dictionnaire, objets, progression, scenarios, zones } from '../data'
import { championParId, groupesMatchups, joueRole, lireCleMatchup } from '../data/guides'
import { roleParId } from '../data/roles'
import { lien } from '../lib/router'
import { slug } from '../lib/texte'
import { useFavoris } from '../lib/stockage'
import { BoutonFavori, EnTeteSection } from '../ui/composants'

interface Fav { cle: string; type: string; titre: string; href: string }

export function resoudreFavori(cle: string): Fav | null {
  const [type, id] = [cle.slice(0, cle.indexOf(':')), cle.slice(cle.indexOf(':') + 1)]
  switch (type) {
    case 'champion': {
      // Un seul favori par champion, partagé par toutes ses variantes de rôle.
      const c = championParId(id)
      return c ? { cle, type: 'Champion', titre: c.nom, href: lien('guides', c.id) } : null
    }
    case 'matchup': {
      const k = lireCleMatchup(id)
      const c = k && championParId(k.champion)
      if (!k || !c || !joueRole(c, k.role)) return null
      const e = groupesMatchups(c, k.role).flatMap((g) => g.entrees).find((x) => x.role === k.roleAdv && slug(x.adversaire.nom) === k.adversaire)
      if (!e) return null
      const duo = k.role === 'bot' || k.role === 'support'
      const href = k.role === 'mid' && e.analyse
        ? lien('guides', c.id, 'matchups', e.adversaire.nom) // adresse historique
        : lien('guides', c.id, k.role, 'matchups', ...(duo ? [e.role] : []), e.adversaire.nom)
      return { cle, type: 'Matchup', titre: `${c.nom} contre ${e.adversaire.nom} (${roleParId[k.role].court})`, href }
    }
    case 'terme': {
      const t = dictionnaire.find((x) => x.id === id)
      return t ? { cle, type: 'Terme', titre: t.terme, href: lien('dictionnaire', t.id) } : null
    }
    case 'objet': {
      const o = objets.find((x) => x.id === id)
      return o ? { cle, type: 'Objet', titre: o.nom, href: lien('catalogue', o.id) } : null
    }
    case 'zone': {
      const z = zones.find((x) => x.id === id)
      return z ? { cle, type: 'Zone', titre: z.nom, href: lien('carte', z.id) } : null
    }
    case 'etape': {
      const e = progression.find((x) => x.id === id)
      return e ? { cle, type: 'Étape', titre: e.titre, href: lien('progression', e.id) } : null
    }
    case 'macro': {
      const s = scenarios.find((x) => x.id === id)
      return s ? { cle, type: 'Scénario', titre: s.titre, href: lien('progression', 'macro', s.id) } : null
    }
  }
  return null
}

export function Favoris() {
  const { favoris, vider } = useFavoris()
  const [confirmer, setConfirmer] = useState(false)
  const liste = favoris.map(resoudreFavori).filter((x): x is Fav => x !== null)
  return (
    <div className="page" style={{ maxWidth: 860 }}>
      <EnTeteSection surtitre="Favoris" titre="Tes favoris">
        Touche l'étoile sur un guide, un matchup, un terme, un objet, une zone ou une étape pour le retrouver ici. Gardés sur cet appareil.
      </EnTeteSection>
      {liste.length === 0 ? (
        <div className="carte-verre ligne" style={{ gap: 12 }}>
          <Star color="var(--laiton)" />
          <span className="discret">Aucun favori pour l'instant.</span>
        </div>
      ) : (
        <div className="grille" style={{ gap: 8 }} data-testid="liste-favoris">
          {liste.map((f) => (
            <div key={f.cle} className="tuile-cadre centre">
              <a className="tuile ligne" href={f.href} style={{ flexWrap: 'nowrap', padding: 14 }}>
                <span className="etiquette" style={{ width: 86, justifyContent: 'center' }}>{f.type}</span>
                <strong style={{ flex: 1 }}>{f.titre}</strong>
              </a>
              <BoutonFavori cle={f.cle} libelle={f.titre} />
            </div>
          ))}
          <button className="bouton-icone" style={{ justifySelf: 'start', marginTop: 10 }} onClick={() => {
            if (!confirmer) return setConfirmer(true)
            vider()
            setConfirmer(false)
          }}>
            <Trash2 size={15} /> {confirmer ? 'Confirmer : tout retirer' : 'Tout retirer'}
          </button>
        </div>
      )}
    </div>
  )
}
