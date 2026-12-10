import { Swords, ShieldAlert, Target, Dumbbell, Map, BookOpen, Sparkles, AlertTriangle } from 'lucide-react'
import { champions, objets, type Champion, type Matchup } from '../data'
import { lien } from '../lib/router'
import { slug } from '../lib/texte'
import { BandeauCouverture, BoutonFavori, Difficulte, EnTeteSection, Fil } from '../ui/composants'
import { Blason, IconeObjet } from '../ui/visuels'
import { NonTrouve } from './NonTrouve'
import { useRef } from 'react'
import { useInclinaison } from '../ui/effets'
import { Coins, Losange, Separateur } from '../ui/ornements'

export function ListeGuides() {
  return (
    <div className="page">
      <EnTeteSection surtitre="Section 1 · Guides" titre="Guides de champions mid">
        Un guide complet par champion : sorts, runes, objets, combos, plan de partie et matchups.
      </EnTeteSection>
      <BandeauCouverture section="guides" />
      <div className="grille grille-3">
        {champions.map((c) => (
          <CarteChampion key={c.id} c={c} />
        ))}
      </div>
    </div>
  )
}

export function CarteChampion({ c, rang = 0 }: { c: Champion; rang?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  useInclinaison(ref)
  return (
    <div className="tuile-cadre carte-champion" ref={ref} style={{ ['--i' as string]: rang }}>
    <span className="reflet" aria-hidden="true" />
    <a className="tuile" href={lien('guides', c.id)} style={{ ['--accent' as string]: c.couleur, padding: 22 }}>
      <Blason nom={c.nom} couleur={c.couleur} taille={68} />
      <h2 style={{ margin: '14px 0 2px' }}>{c.nom}</h2>
      <div className="tres-discret" style={{ marginBottom: 10 }}>{c.titre} · {c.role}</div>
      <p className="discret" style={{ fontSize: '0.93rem' }}>{c.pitch}</p>
      <div className="ligne">
        <Difficulte niveau={c.difficulte} />
        <span className="etiquette">{c.matchups.length} matchups</span>
      </div>
    </a>
    <BoutonFavori cle={`champion:${c.id}`} libelle={c.nom} />
    </div>
  )
}

const ONGLETS: { id: string; nom: string; icone: typeof Swords }[] = [
  { id: 'apercu', nom: 'Aperçu', icone: BookOpen },
  { id: 'sorts', nom: 'Sorts et combos', icone: Sparkles },
  { id: 'build', nom: 'Runes et objets', icone: Target },
  { id: 'plan', nom: 'Plan de partie', icone: Map },
  { id: 'matchups', nom: 'Matchups', icone: Swords },
  { id: 'exercices', nom: 'Erreurs et exercices', icone: Dumbbell },
]

export function GuideChampion({ id, onglet = 'apercu', cible }: { id: string; onglet?: string; cible?: string }) {
  const c = champions.find((x) => x.id === id)
  if (!c) return <NonTrouve quoi="ce champion" />
  const ong = ONGLETS.find((o) => o.id === onglet) ? onglet : 'apercu'
  return (
    <div className="page" style={{ ['--accent' as string]: c.couleur }}>
      <Fil elements={[['Guides', lien('guides')], [c.nom]]} />
      <header className="ligne" style={{ gap: 18, alignItems: 'center', marginBottom: 18 }}>
        <Blason nom={c.nom} couleur={c.couleur} taille={84} />
        <div style={{ flex: 1, minWidth: 200 }}>
          <div className="surtitre" style={{ color: c.couleur }}><Losange /> {c.role} · mid</div>
          <h1 style={{ marginBottom: 4 }}>{c.nom}</h1>
          <div className="ligne">
            <span className="discret">{c.titre}</span>
            <Difficulte niveau={c.difficulte} />
          </div>
        </div>
        <BoutonFavori cle={`champion:${c.id}`} libelle={c.nom} />
      </header>
      <Separateur className="gauche" />
      <nav className="onglets" aria-label="Parties du guide">
        {ONGLETS.map((o) => (
          <a key={o.id} href={lien('guides', c.id, o.id)} className={ong === o.id ? 'actif' : ''} aria-current={ong === o.id ? 'page' : undefined}>
            {o.nom}
          </a>
        ))}
      </nav>
      {ong === 'apercu' && <Apercu c={c} />}
      {ong === 'sorts' && <Sorts c={c} />}
      {ong === 'build' && <Build c={c} />}
      {ong === 'plan' && <Plan c={c} />}
      {ong === 'matchups' && <Matchups c={c} cible={cible} />}
      {ong === 'exercices' && <Exercices c={c} />}
    </div>
  )
}

function Apercu({ c }: { c: Champion }) {
  return (
    <div className="grille" style={{ gap: 18 }}>
      <div className="carte-verre panneau-orne">
        <Coins />
        <p style={{ fontSize: '1.08rem', margin: 0 }}>{c.pitch}</p>
      </div>
      <div className="grille grille-2">
        <div className="carte-verre">
          <h3 style={{ color: 'var(--vert)' }}>Forces</h3>
          <ul className="puces">{c.forces.map((f, i) => <li key={i}>{f}</li>)}</ul>
        </div>
        <div className="carte-verre">
          <h3 style={{ color: 'var(--rouge)' }}>Faiblesses</h3>
          <ul className="puces">{c.faiblesses.map((f, i) => <li key={i}>{f}</li>)}</ul>
        </div>
      </div>
      <div className="grille grille-2">
        <div className="carte-verre">
          <h3>Ordre des compétences</h3>
          <p className="discret" style={{ margin: 0 }}>{c.ordreCompetences}</p>
        </div>
        <div className="carte-verre">
          <h3>Sorts d'invocateur</h3>
          <div className="ligne">{c.sortsInvocateur.map((s) => <span key={s} className="etiquette laiton">{s}</span>)}</div>
        </div>
      </div>
      <div className="grille grille-3">
        {ONGLETS.slice(1).map((o) => (
          <a key={o.id} className="tuile" href={lien('guides', c.id, o.id)}>
            <o.icone size={22} color={c.couleur} />
            <h3 style={{ margin: '10px 0 0' }}>{o.nom}</h3>
          </a>
        ))}
      </div>
    </div>
  )
}

function Sorts({ c }: { c: Champion }) {
  return (
    <div className="grille" style={{ gap: 18 }}>
      <div className="grille grille-2">
        {c.sorts.map((s) => (
          <div key={s.touche} className="carte-verre">
            <div className="ligne" style={{ marginBottom: 10 }}>
              <span className="touche">{s.touche}</span>
              <h3 style={{ margin: 0 }}>{s.nom}</h3>
            </div>
            <p className="discret">{s.resume}</p>
            <p style={{ margin: 0, fontSize: '0.93rem' }}><strong style={{ color: 'var(--accent)' }}>Conseil · </strong>{s.conseil}</p>
          </div>
        ))}
      </div>
      <h2 style={{ marginTop: 10 }}>Combos</h2>
      <div className="grille grille-2">
        {c.combos.map((k) => (
          <div key={k.nom} className="carte-verre">
            <div className="ligne" style={{ justifyContent: 'space-between' }}>
              <h3 style={{ margin: 0 }}>{k.nom}</h3>
              <Difficulte niveau={k.difficulte} />
            </div>
            <div className="ligne" style={{ margin: '12px 0', gap: 6 }}>
              {k.touches.split(/\s*[>→]\s*/).map((t, i, a) => (
                <span key={i} className="ligne" style={{ gap: 6 }}>
                  <span className="touche">{t}</span>
                  {i < a.length - 1 && <span className="tres-discret">›</span>}
                </span>
              ))}
            </div>
            <p className="discret" style={{ margin: 0 }}>{k.quand}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

function ListeObjets({ ids }: { ids: string[] }) {
  return (
    <div className="grille" style={{ gap: 8 }}>
      {ids.map((id, i) => {
        const o = objets.find((x) => x.id === id)
        return (
          <a key={id + i} href={lien('catalogue', id)} className="ligne tuile" style={{ padding: 10, gap: 12 }}>
            {o ? <IconeObjet nom={o.nom} categorie={o.categorie} taille={38} /> : null}
            <span style={{ flex: 1 }}>{o ? o.nom : id}</span>
            {o && <span className="tres-discret">{o.cout} or</span>}
          </a>
        )
      })}
    </div>
  )
}

function Build({ c }: { c: Champion }) {
  return (
    <div className="grille" style={{ gap: 18 }}>
      <h2>Runes</h2>
      <div className="grille grille-2">
        {c.runes.map((r) => (
          <div key={r.nom} className="carte-verre">
            <h3>{r.nom}</h3>
            <div className="ligne" style={{ marginBottom: 12 }}>
              <span className="etiquette laiton">{r.principale}</span>
              <span className="etiquette">{r.secondaire}</span>
            </div>
            <p style={{ fontWeight: 700, color: 'var(--accent)', margin: '0 0 6px' }}>{r.cle}</p>
            <ul className="puces">{r.lignes.map((l) => <li key={l}>{l}</li>)}</ul>
            <ul className="puces" style={{ marginTop: 8 }}>{r.lignesSecondaires.map((l) => <li key={l}>{l}</li>)}</ul>
            <p className="tres-discret" style={{ margin: '8px 0' }}>Fragments : {r.fragments.join(' · ')}</p>
            <p className="discret" style={{ margin: 0 }}>{r.pourquoi}</p>
          </div>
        ))}
      </div>
      <h2 style={{ marginTop: 10 }}>Objets</h2>
      <div className="grille grille-2">
        {c.builds.map((b) => (
          <div key={b.nom} className="carte-verre">
            <h3>{b.nom}</h3>
            <p className="discret">{b.quand}</p>
            <h4 className="tres-discret">Départ</h4>
            <ListeObjets ids={b.objetsDepart} />
            <h4 className="tres-discret" style={{ marginTop: 14 }}>Objets clés, dans l'ordre</h4>
            <ListeObjets ids={b.objetsCoeur} />
            <h4 className="tres-discret" style={{ marginTop: 14 }}>Bottes</h4>
            <ListeObjets ids={[b.bottes]} />
            {b.situationnels.length > 0 && (
              <>
                <h4 className="tres-discret" style={{ marginTop: 14 }}>Selon la partie</h4>
                <ListeObjets ids={b.situationnels} />
              </>
            )}
          </div>
        ))}
      </div>
      <p className="tres-discret">Valeurs et objets indicatifs pour le patch de référence : vérifie dans la boutique en jeu.</p>
    </div>
  )
}

function Plan({ c }: { c: Champion }) {
  return (
    <div className="grille grille-3">
      {c.phases.map((p) => (
        <div key={p.phase} className="carte-verre">
          <div className="surtitre" style={{ color: 'var(--accent)' }}>{p.phase}</div>
          <h3>{p.objectif}</h3>
          <ul className="puces">{p.conseils.map((x, i) => <li key={i}>{x}</li>)}</ul>
        </div>
      ))}
    </div>
  )
}

function Matchups({ c, cible }: { c: Champion; cible?: string }) {
  const tries = [...c.matchups].sort((a, b) => a.difficulte - b.difficulte || a.adversaire.localeCompare(b.adversaire))
  const choisi = cible ? c.matchups.find((m) => slug(m.adversaire) === slug(cible)) : undefined
  if (choisi) return <FicheMatchup c={c} m={choisi} />
  return (
    <>
      <p className="discret">Choisis l'adversaire de ta voie. Un matchup à la fois : relis la fiche juste avant la partie.</p>
      <div className="grille grille-3">
        {tries.map((m) => (
          <div key={m.adversaire} className="tuile-cadre">
          <a className="tuile" href={lien('guides', c.id, 'matchups', m.adversaire)}>
            <h3 style={{ margin: 0 }}>{c.nom} contre {m.adversaire}</h3>
            <div style={{ margin: '8px 0' }}><Difficulte niveau={m.difficulte} /></div>
            <p className="discret" style={{ margin: 0, fontSize: '0.92rem' }}>{m.resume}</p>
          </a>
          <BoutonFavori cle={`matchup:${c.id}/${slug(m.adversaire)}`} libelle={`${c.nom} contre ${m.adversaire}`} />
          </div>
        ))}
      </div>
    </>
  )
}

function FicheMatchup({ c, m }: { c: Champion; m: Matchup }) {
  return (
    <div className="grille" style={{ gap: 18 }}>
      <div className="ligne" style={{ justifyContent: 'space-between' }}>
        <a className="tres-discret" href={lien('guides', c.id, 'matchups')}>‹ Tous les matchups de {c.nom}</a>
      </div>
      <div className="carte-verre">
        <div className="ligne" style={{ justifyContent: 'space-between' }}>
          <h2 style={{ margin: 0 }}>{c.nom} contre {m.adversaire}</h2>
          <BoutonFavori cle={`matchup:${c.id}/${slug(m.adversaire)}`} libelle={`${c.nom} contre ${m.adversaire}`} />
        </div>
        <div style={{ margin: '10px 0' }}><Difficulte niveau={m.difficulte} /></div>
        <p style={{ fontSize: '1.05rem', margin: 0 }}>{m.resume}</p>
      </div>
      <div className="carte-verre">
        <h3>Niveaux 1 à 5</h3>
        <p className="discret" style={{ margin: 0 }}>{m.niveaux1a5}</p>
      </div>
      <div className="grille grille-2">
        <div className="carte-verre">
          <h3 className="ligne" style={{ color: 'var(--rouge)' }}><ShieldAlert size={18} /> À respecter</h3>
          <ul className="puces">{m.dangers.map((d, i) => <li key={i}>{d}</li>)}</ul>
        </div>
        <div className="carte-verre">
          <h3 className="ligne" style={{ color: 'var(--vert)' }}><Target size={18} /> Quand engager</h3>
          <ul className="puces">{m.fenetres.map((d, i) => <li key={i}>{d}</li>)}</ul>
        </div>
      </div>
      {m.objets && (
        <div className="carte-verre">
          <h3>Ajustement d'objets</h3>
          <p className="discret" style={{ margin: 0 }}>{m.objets}</p>
        </div>
      )}
    </div>
  )
}

function Exercices({ c }: { c: Champion }) {
  return (
    <div className="grille grille-2">
      <div className="carte-verre">
        <h3 className="ligne"><AlertTriangle size={18} color="var(--rouge)" /> Erreurs fréquentes</h3>
        <ul className="puces">{c.erreursFrequentes.map((x, i) => <li key={i}>{x}</li>)}</ul>
      </div>
      <div className="carte-verre">
        <h3 className="ligne"><Dumbbell size={18} color="var(--accent)" /> Exercices</h3>
        <ol className="puces">{c.exercices.map((x, i) => <li key={i} style={{ marginBottom: 10 }}>{x}</li>)}</ol>
        <a className="etiquette cyan" href={lien('progression')}>Voir le parcours de progression ›</a>
      </div>
    </div>
  )
}
