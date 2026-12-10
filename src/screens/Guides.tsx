import { useEffect, useMemo, useRef, useState } from 'react'
import { Swords, ShieldAlert, Target, Dumbbell, Map, BookOpen, Sparkles, AlertTriangle, Search, X, Info, ArrowRight, FileText } from 'lucide-react'
import { objets, type ChampionCatalogue, type CompetencesOfficielles, type Matchup, type RoleId, type Variante } from '../data'
import {
  aUnGuide, baseRedigee, catalogue, championParId, championsDuRole, chargerCompetences, cleMatchup, couvertureGuides, filtrerParNom,
  analyserGuide, groupesMatchups, joueRole, metaCatalogue, portrait, rolePrincipal, rolesDe, STATUTS, varianteRedigee, type EntreeMatchup, type GroupeMatchups,
} from '../data/guides'
import { NIVEAUX, ROLES, estRole, roleParId } from '../data/roles'
export { analyserGuide }
import { lien } from '../lib/router'
import { slug } from '../lib/texte'
import { useEtatSession } from '../lib/stockage'
import { BoutonFavori, Difficulte, Fil } from '../ui/composants'
import { IconeObjet, Portrait } from '../ui/visuels'
import { NonTrouve } from './NonTrouve'
import { useHalo, useInclinaison } from '../ui/effets'
import { Apparition, BoutonAimant } from '../ui/animes'
import { Coins, Losange, Separateur } from '../ui/ornements'

const COULEUR_DEFAUT = '#d8b46a'
const couleurDe = (id: string) => baseRedigee(id)?.couleur ?? COULEUR_DEFAUT
const RANG_MAX = 8 // décalage maximal de l'apparition en cascade
const nf = (n: number) => n.toLocaleString('fr-FR')

// =====================================================================================================
// Catalogue
// =====================================================================================================

export function ListeGuides({ categorie: role }: { categorie?: RoleId }) {
  const [q, setQ] = useEtatSession<string>('guides-recherche', '')
  const [detailles, setDetailles] = useEtatSession<'oui' | 'non'>('guides-detailles', 'non')
  const champ = useRef<HTMLInputElement>(null)
  const entete = useRef<HTMLElement>(null)
  useHalo(entete)

  const filtres = useMemo(() => {
    const l = filtrerParNom(role ? championsDuRole(role) : catalogue, q)
    return detailles === 'oui' ? l.filter((c) => aUnGuide(c.id)) : l
  }, [role, q, detailles])
  const ailleurs = role && filtres.length === 0 ? filtrerParNom(catalogue, q).length : 0
  const cv = useMemo(couvertureGuides, [])
  const nomCategorie = role ? roleParId[role].nom : 'Tous les champions'

  return (
    <div className="page">
      <header className="entete-section entete-guides" ref={entete}>
        <div className="surtitre"><Losange /> Section 1 · Guides</div>
        <h1 style={{ marginBottom: 8 }}>Guides des champions</h1>
        <p className="discret" style={{ maxWidth: 720, fontSize: '1.05rem' }}>
          Les {cv.champions} champions du patch {metaCatalogue.patch}, rangés par rôle. Chaque champion a une fiche de base ; les guides détaillés
          ajoutent des conseils propres à chaque rôle.
        </p>
        <div className="ligne" style={{ gap: 6, marginTop: 6 }}>
          <BoutonAimant principal onClick={() => { champ.current?.focus(); champ.current?.scrollIntoView({ block: 'center' }) }}>
            <Search size={16} /> Chercher un champion
          </BoutonAimant>
          <BoutonAimant onClick={() => setDetailles(detailles === 'oui' ? 'non' : 'oui')} aria-pressed={detailles === 'oui'} aria-controls="grille-champions">
            {detailles === 'oui' ? 'Voir toutes les fiches' : `Guides détaillés seulement (${cv.guidesDetailles})`}
          </BoutonAimant>
        </div>
        <Separateur className="gauche" />
      </header>

      <div className="bandeau-partiel" role="note" data-testid="couverture">
        <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        <span>
          <strong>Couverture réelle :</strong> {cv.guidesDetailles} guides détaillés ({cv.variantesRedigees} variantes de rôle sur {nf(cv.variantesPossibles)}),{' '}
          {cv.analyses} matchups analysés, {nf(cv.aDocumenter)} encore à documenter.
        </span>
      </div>

      <nav className="filtres-roles" aria-label="Catégories de champions">
        <a href={lien('guides')} className={!role ? 'actif' : ''} aria-current={!role ? 'page' : undefined}>
          Tous les champions <span className="compte">{catalogue.length}</span>
        </a>
        {ROLES.map((r) => (
          <a key={r.id} href={lien('guides', 'categorie', r.id)} className={role === r.id ? 'actif' : ''} aria-current={role === r.id ? 'page' : undefined} data-categorie={r.id}>
            <IconeRole role={r.id} /> {r.nom} <span className="compte">{championsDuRole(r.id).length}</span>
          </a>
        ))}
      </nav>

      <div className="barre-recherche">
        <label className="champ-icone" style={{ flex: 1, minWidth: 220 }}>
          <span className="sr-only">Chercher un champion par nom</span>
          <Search size={18} />
          <input
            ref={champ}
            className="champ"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={role ? `Chercher en ${nomCategorie}…` : 'Chercher un champion…'}
            autoComplete="off"
            spellCheck={false}
            data-testid="recherche-champion"
          />
        </label>
        <span className="tres-discret" aria-live="polite" data-testid="compte-champions">
          {filtres.length} {filtres.length > 1 ? 'champions' : 'champion'}
        </span>
      </div>
      {role && <p className="tres-discret" style={{ margin: '-6px 0 16px' }}>{roleParId[role].description}</p>}

      <Apparition aria-label={`Champions : ${nomCategorie}`}>
        {filtres.length === 0 ? (
          <div className="carte-verre vide" data-testid="etat-vide">
            <h2 style={{ marginTop: 0 }}>Aucun champion trouvé</h2>
            <p className="discret">
              Aucun champion {detailles === 'oui' ? 'avec un guide détaillé ' : ''}ne correspond à « {q.trim()} » {role ? `en ${nomCategorie}` : 'dans la liste'}.
            </p>
            <div className="ligne">
              {q && <button type="button" className="bouton-icone" onClick={() => { setQ(''); champ.current?.focus() }}><X size={15} /> Effacer la recherche</button>}
              {detailles === 'oui' && <button type="button" className="bouton-icone" onClick={() => setDetailles('non')}>Voir toutes les fiches</button>}
              {ailleurs > 0 && <a className="bouton-icone" href={lien('guides')}>Chercher dans tous les champions ({ailleurs})</a>}
            </div>
          </div>
        ) : (
          <div className="grille grille-cat" id="grille-champions">
            {filtres.map((c, i) => <CarteChampion key={c.id} c={c} role={role} rang={Math.min(i, RANG_MAX)} />)}
          </div>
        )}
      </Apparition>

      <p className="tres-discret" style={{ marginTop: 26 }}>
        Les champions sans guide détaillé ont une fiche de base : présentation et sorts officiels, repères du rôle clairement signalés comme
        génériques, et la liste de leurs adversaires. Aucun taux de victoire n’est affiché : aucune source chiffrée n’a pu être vérifiée.
      </p>
      <p className="tres-discret">
        Liste et portraits : Data Dragon {metaCatalogue.version} (Riot Games, patch {metaCatalogue.patch}). Rôles : taux de jeu par rôle publiés par{' '}
        {metaCatalogue.roles.source} (patch {metaCatalogue.roles.patch}, sans rang, région ni taille d’échantillon publiés). Rôle principal = le plus joué ;
        secondaire = aussi joué ; choix de niche = cité par la source sans taux mesuré.
      </p>
    </div>
  )
}

function IconeRole({ role, taille = 14 }: { role: RoleId; taille?: number }) {
  // Pictogrammes originaux : position de la voie sur une carte carrée.
  const points: Record<RoleId, [number, number]> = { top: [6, 6], jungle: [9, 13], mid: [12, 12], bot: [18, 18], support: [16, 19] }
  const [x, y] = points[role]
  return (
    <svg width={taille} height={taille} viewBox="0 0 24 24" aria-hidden="true" className="icone-role">
      <rect x="2.5" y="2.5" width="19" height="19" rx="3" fill="none" stroke="currentColor" strokeOpacity=".45" strokeWidth="1.6" />
      <path d="M4 20 L20 4" stroke="currentColor" strokeOpacity=".3" strokeWidth="1.4" />
      {role === 'support' ? <path d={`M${x - 3} ${y} h6 M${x} ${y - 3} v6`} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /> : <circle cx={x} cy={y} r="3.2" fill="currentColor" />}
    </svg>
  )
}

export function ChipsRoles({ c, actif }: { c: ChampionCatalogue; actif?: RoleId }) {
  const roles = rolesDe(c)
  if (roles.length === 0) return <span className="chips-roles"><span className="chip-role niche">Rôle non documenté</span></span>
  return (
    <span className="chips-roles">
      {roles.map((r) => (
        <span key={r.role} className={`chip-role ${r.niveau}` + (actif === r.role ? ' actif' : '')} title={`${roleParId[r.role].nom} : ${NIVEAUX[r.niveau].toLowerCase()}`}>
          <IconeRole role={r.role} taille={12} />
          {roleParId[r.role].court}
          <span className="sr-only"> ({NIVEAUX[r.niveau].toLowerCase()})</span>
        </span>
      ))}
    </span>
  )
}

export function CarteChampion({ c, role, rang = 0 }: { c: ChampionCatalogue; role?: RoleId; rang?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  useInclinaison(ref, 4)
  const detaille = aUnGuide(c.id)
  const couleur = couleurDe(c.id)
  return (
    <div className="tuile-cadre carte-champion" ref={ref} style={{ ['--i' as string]: rang }} data-champion={c.id}>
      <span className="reflet" aria-hidden="true" />
      <a className="tuile carte-cat" href={role ? lien('guides', c.id, role) : lien('guides', c.id)} style={{ ['--accent' as string]: couleur }}>
        <Portrait riot={c.riot} nom={c.nom} url={portrait(c.riot)} taille={64} couleur={couleur} />
        <span className="carte-cat-texte">
          <strong className="carte-cat-nom">{c.nom}</strong>
          <span className="tres-discret carte-cat-titre">{c.titre}</span>
          <ChipsRoles c={c} actif={role} />
          <span className={'etiquette ' + (detaille ? 'laiton' : '')}>
            {detaille ? <><Sparkles size={12} /> Guide détaillé</> : <><FileText size={12} /> Fiche de base</>}
          </span>
        </span>
      </a>
      <BoutonFavori cle={`champion:${c.id}`} libelle={c.nom} />
    </div>
  )
}

// =====================================================================================================
// Fiche champion
// =====================================================================================================

const ONGLETS: { id: string; nom: string; icone: typeof Swords; redige?: boolean }[] = [
  { id: 'apercu', nom: 'Aperçu', icone: BookOpen },
  { id: 'sorts', nom: 'Sorts et combos', icone: Sparkles },
  { id: 'build', nom: 'Runes et objets', icone: Target, redige: true },
  { id: 'plan', nom: 'Plan de partie', icone: Map, redige: true },
  { id: 'matchups', nom: 'Matchups', icone: Swords },
  { id: 'exercices', nom: 'Erreurs et exercices', icone: Dumbbell, redige: true },
]

export function GuideChampion({ id, reste = [] }: { id: string; reste?: (string | undefined)[] }) {
  const c = championParId(id)
  if (!c) return <NonTrouve quoi="ce champion" />
  const { role: demande, onglet, cible } = analyserGuide(reste)
  const role = demande ?? rolePrincipal(c)
  const v = role ? varianteRedigee(c.id, role) : undefined
  const b = baseRedigee(c.id)
  const couleur = couleurDe(c.id)
  const disponibles = ONGLETS.filter((o) => !o.redige || v)
  const ong = onglet && disponibles.some((o) => o.id === onglet) ? onglet : 'apercu'
  const niveau = role ? joueRole(c, role)?.niveau : undefined
  const lienOnglet = (o: string) => (role ? lien('guides', c.id, role, o) : lien('guides', c.id, o))
  const difficulte = c.difficulteRiot && c.difficulteRiot > 0 ? c.difficulteRiot : null

  return (
    <div className="page" style={{ ['--accent' as string]: couleur }}>
      <Fil elements={[['Guides', lien('guides')], ...(role ? [[roleParId[role].nom, lien('guides', 'categorie', role)] as [string, string]] : []), [c.nom]]} />
      <header className="entete-fiche">
        <Portrait riot={c.riot} nom={c.nom} url={portrait(c.riot)} taille={88} couleur={couleur} prioritaire className="portrait-fiche" />
        <div style={{ flex: 1, minWidth: 200 }}>
          <div className="surtitre" style={{ color: couleur }}>
            <Losange /> {role ? roleParId[role].nom : 'Rôle non documenté'}{niveau ? ` · ${NIVEAUX[niveau].toLowerCase()}` : ''}
          </div>
          <h1 style={{ marginBottom: 4 }}>{c.nom}</h1>
          <div className="ligne">
            <span className="discret">{c.titre}</span>
            {difficulte && <span className="etiquette" title="Difficulté indiquée par Riot dans Data Dragon">Difficulté Riot : {difficulte}/10</span>}
            <span className={'etiquette ' + (v ? 'laiton' : '')} data-testid="type-fiche">{v ? 'Variante rédigée' : 'Fiche de base'}</span>
          </div>
        </div>
        <BoutonFavori cle={`champion:${c.id}`} libelle={c.nom} />
      </header>

      {c.roles.length > 0 && (
        <nav className="choix-role" aria-label={`Rôles de ${c.nom}`}>
          {rolesDe(c).map((r) => {
            const actif = r.role === role
            const redige = !!varianteRedigee(c.id, r.role)
            const garderOnglet = ong !== 'apercu' && (redige || !ONGLETS.find((o) => o.id === ong)?.redige)
            return (
              <a key={r.role} href={lien('guides', c.id, r.role, ...(garderOnglet ? [ong] : []))} className={actif ? 'actif' : ''} aria-current={actif ? 'page' : undefined} data-role={r.role}>
                <IconeRole role={r.role} />
                <span>{roleParId[r.role].nom}</span>
                <span className="choix-role-niveau">{NIVEAUX[r.niveau]}{redige ? ' · rédigé' : ''}</span>
              </a>
            )
          })}
        </nav>
      )}
      <Separateur className="gauche" />

      <nav className="onglets" aria-label="Parties du guide">
        {disponibles.map((o) => (
          <a key={o.id} href={lienOnglet(o.id)} className={ong === o.id ? 'actif' : ''} aria-current={ong === o.id ? 'page' : undefined}>
            {o.nom}
          </a>
        ))}
      </nav>
      {demande && !niveau && (
        <div className="bandeau-partiel" role="note">
          <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>La source des rôles ne cite pas {c.nom} en {roleParId[demande].nom}. La fiche reste consultable, sans conseils propres à ce rôle.</span>
        </div>
      )}
      {ong === 'apercu' && <Apercu c={c} role={role} v={v} lienOnglet={lienOnglet} />}
      {ong === 'sorts' && <Sorts c={c} v={v} />}
      {ong === 'build' && v && <Build v={v} />}
      {ong === 'plan' && v && <Plan v={v} />}
      {ong === 'matchups' && role && <Matchups c={c} role={role} cible={cible} />}
      {ong === 'matchups' && !role && <p className="discret">Aucun rôle documenté : la liste des adversaires ne peut pas être construite.</p>}
      {ong === 'exercices' && v && <Exercices v={v} />}
      <EtatFiche c={c} role={role} v={v} aBase={!!b} />
    </div>
  )
}

function EtatFiche({ c, role, v, aBase }: { c: ChampionCatalogue; role?: RoleId; v?: Variante; aBase: boolean }) {
  return (
    <aside className="etat-fiche" aria-label="Sources et état de la fiche" data-testid="etat-fiche">
      <h2 className="etat-fiche-titre">Sources et état de la fiche</h2>
      <ul className="puces tres-discret">
        <li>Nom, titre, portrait, sorts et recharges : Data Dragon {metaCatalogue.version} (Riot Games), patch {metaCatalogue.patch}.</li>
        <li>Rôles : {metaCatalogue.roles.source}, taux de jeu du patch {metaCatalogue.roles.patch} (aucun rang, région ni échantillon publiés).</li>
        {v
          ? v.sources.map((s, i) => (
              <li key={i}>
                Recommandations ({s.type === 'analyse' ? 'analyse rédigée' : 'statistique'}) : {s.libelle}
                {s.rang && ` Rang : ${s.rang}.`}{s.region && ` Région : ${s.region}.`}{s.echantillon && ` Échantillon : ${s.echantillon}.`}
              </li>
            ))
          : <li>Aucune recommandation rédigée pour {c.nom}{role ? ` en ${roleParId[role].nom}` : ''} : variante peu documentée.</li>}
        {!aBase && <li>Forces, faiblesses et conseils de sorts : pas encore rédigés pour {c.nom}.</li>}
        {v?.aCompleter && v.aCompleter.length > 0 && <li>À compléter : {v.aCompleter.join(' · ')}.</li>}
      </ul>
    </aside>
  )
}

function Apercu({ c, role, v, lienOnglet }: { c: ChampionCatalogue; role?: RoleId; v?: Variante; lienOnglet: (o: string) => string }) {
  const b = baseRedigee(c.id)
  const comp = useCompetences(c.id)
  return (
    <div className="grille" style={{ gap: 18 }}>
      <div className="carte-verre panneau-orne">
        <Coins />
        {v ? <p style={{ fontSize: '1.08rem', margin: 0 }}>{v.enBref}</p> : <p style={{ fontSize: '1.02rem', margin: 0 }}>{comp?.resume ?? '…'}</p>}
        {v && b && <p className="discret" style={{ margin: '12px 0 0' }}>{b.pitch}</p>}
        {!v && <p className="tres-discret" style={{ margin: '10px 0 0' }}>Présentation officielle (Data Dragon).</p>}
      </div>
      {!v && role && <PeuDocumentee c={c} role={role} />}
      {b && (
        <div className="grille grille-2">
          <div className="carte-verre">
            <h3 style={{ color: 'var(--vert)' }}>Forces</h3>
            <ul className="puces">{b.forces.map((f, i) => <li key={i}>{f}</li>)}</ul>
          </div>
          <div className="carte-verre">
            <h3 style={{ color: 'var(--rouge)' }}>Faiblesses</h3>
            <ul className="puces">{b.faiblesses.map((f, i) => <li key={i}>{f}</li>)}</ul>
          </div>
        </div>
      )}
      {v && (
        <>
          <div className="grille grille-2">
            <div className="carte-verre">
              <h3>Ordre des compétences</h3>
              <p className="discret" style={{ margin: 0 }}>{v.ordreCompetences}</p>
            </div>
            <div className="carte-verre">
              <h3>Sorts d'invocateur</h3>
              <div className="ligne">{v.sortsInvocateur.map((s) => <span key={s} className="etiquette laiton">{s}</span>)}</div>
            </div>
          </div>
          {v.objectifsDebut.length > 0 && (
            <div className="carte-verre">
              <h3>Objectifs du début de partie</h3>
              <ul className="puces">{v.objectifsDebut.map((x, i) => <li key={i}>{x}</li>)}</ul>
            </div>
          )}
        </>
      )}
      <div className="grille grille-3">
        {ONGLETS.slice(1).filter((o) => !o.redige || v).map((o) => (
          <a key={o.id} className="tuile" href={lienOnglet(o.id)}>
            <o.icone size={22} color="var(--accent)" />
            <h3 style={{ margin: '10px 0 0' }}>{o.nom}</h3>
          </a>
        ))}
      </div>
    </div>
  )
}

function PeuDocumentee({ c, role }: { c: ChampionCatalogue; role: RoleId }) {
  const r = roleParId[role]
  const autres = rolesDe(c).filter((x) => x.role !== role && varianteRedigee(c.id, x.role))
  return (
    <div className="carte-verre peu-documentee" data-testid="peu-documentee">
      <h3 className="ligne" style={{ color: 'var(--laiton-2)' }}><Info size={18} /> Variante peu documentée</h3>
      <p className="discret">
        Pas encore de runes, d’objets, de plan de partie ni de matchups rédigés pour {c.nom} en {r.nom}. Plutôt que des conseils génériques présentés
        comme propres à {c.nom}, voici ce qui existe vraiment : les sorts officiels (onglet Sorts) et la liste des adversaires du rôle.
      </p>
      {autres.length > 0 && (
        <p className="discret">
          Guide rédigé disponible :{' '}
          {autres.map((x, i) => <span key={x.role}>{i > 0 && ', '}<a className="lien" href={lien('guides', c.id, x.role)}>{c.nom} en {roleParId[x.role].nom}</a></span>)}.
        </p>
      )}
      <h4 className="tres-discret" style={{ margin: '14px 0 6px' }}>Repères valables pour tout champion en {r.nom} (pas propres à {c.nom})</h4>
      <ul className="puces">{r.reperes.map((x, i) => <li key={i}>{x}</li>)}</ul>
    </div>
  )
}

function useCompetences(id: string): CompetencesOfficielles | null | undefined {
  const [etat, setEtat] = useState<{ id: string; v: CompetencesOfficielles | null } | null>(null)
  useEffect(() => {
    let actif = true
    chargerCompetences().then(
      (t) => { if (actif) setEtat({ id, v: t[id] ?? null }) },
      () => { if (actif) setEtat({ id, v: null }) },
    )
    return () => { actif = false }
  }, [id])
  return etat?.id === id ? etat.v : undefined
}

const recharge = (r: string) => (r && r !== '0' ? `Recharge : ${r.replace(/\./g, ',')} s` : '')
const TOUCHES = ['A', 'Z', 'E', 'R'] as const

function SortsOfficiels({ id, conseils }: { id: string; conseils?: Partial<Record<string, string>> }) {
  const comp = useCompetences(id)
  if (comp === undefined) return <p className="tres-discret" aria-busy="true">Chargement des sorts officiels…</p>
  if (comp === null) return <p className="tres-discret">Sorts officiels indisponibles pour le moment.</p>
  const lignes = [{ touche: 'P', nom: comp.passif.nom, description: comp.passif.description, recharge: '' }, ...comp.sorts.map((s, i) => ({ touche: TOUCHES[i], ...s }))]
  return (
    <div className="grille grille-2" data-testid="sorts-officiels">
      {lignes.map((s) => (
        <div key={s.touche} className="carte-verre">
          <div className="ligne" style={{ marginBottom: 10 }}>
            <span className="touche">{s.touche}</span>
            <h3 style={{ margin: 0, flex: 1 }}>{s.nom}</h3>
            {recharge(s.recharge) && <span className="tres-discret">{recharge(s.recharge)}</span>}
          </div>
          <p className="discret" style={{ marginBottom: conseils?.[s.touche] ? undefined : 0 }}>{s.description}</p>
          {conseils?.[s.touche] && <p style={{ margin: 0, fontSize: '0.93rem' }}><strong style={{ color: 'var(--accent)' }}>Conseil · </strong>{conseils[s.touche]}</p>}
        </div>
      ))}
    </div>
  )
}

function Sorts({ c, v }: { c: ChampionCatalogue; v?: Variante }) {
  const b = baseRedigee(c.id)
  return (
    <div className="grille" style={{ gap: 18 }}>
      <p className="tres-discret" style={{ margin: 0 }}>
        Descriptions et recharges officielles (Data Dragon). Touches en AZERTY.{b ? ' Les conseils sont rédigés par le guide.' : ' Pas encore de conseils rédigés pour ce champion.'}
      </p>
      <SortsOfficiels id={c.id} conseils={b?.conseilsSorts} />
      {v?.combos && v.combos.length > 0 && (
        <>
          <h2 style={{ marginTop: 10 }}>Combos</h2>
          <div className="grille grille-2">
            {v.combos.map((k) => (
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
        </>
      )}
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

function Build({ v }: { v: Variante }) {
  return (
    <div className="grille" style={{ gap: 18 }}>
      <h2>Runes</h2>
      <div className="grille grille-2">
        {v.runes.map((r) => (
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
        {v.builds.map((b) => (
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
      <p className="tres-discret">
        Recommandations issues d’une analyse rédigée, sans taux de victoire ni échantillon. Noms officiels du patch {metaCatalogue.patch} ; coûts indicatifs, vérifie
        dans la boutique en jeu.
      </p>
    </div>
  )
}

function Plan({ v }: { v: Variante }) {
  return (
    <div className="grille grille-3">
      {v.phases.map((p) => (
        <div key={p.phase} className="carte-verre">
          <div className="surtitre" style={{ color: 'var(--accent)' }}>{p.phase}</div>
          <h3>{p.objectif}</h3>
          <ul className="puces">{p.conseils.map((x, i) => <li key={i}>{x}</li>)}</ul>
        </div>
      ))}
    </div>
  )
}

function Exercices({ v }: { v: Variante }) {
  return (
    <div className="grille grille-2">
      <div className="carte-verre">
        <h3 className="ligne"><AlertTriangle size={18} color="var(--rouge)" /> Erreurs fréquentes</h3>
        <ul className="puces">{(v.erreursFrequentes ?? []).map((x, i) => <li key={i}>{x}</li>)}</ul>
      </div>
      <div className="carte-verre">
        <h3 className="ligne"><Dumbbell size={18} color="var(--accent)" /> Exercices</h3>
        <ol className="puces">{(v.exercices ?? []).map((x, i) => <li key={i} style={{ marginBottom: 10 }}>{x}</li>)}</ol>
        <a className="etiquette cyan" href={lien('progression')}>Voir le parcours de progression ›</a>
      </div>
    </div>
  )
}

// =====================================================================================================
// Matchups
// =====================================================================================================

const DUO = (r: RoleId) => r === 'bot' || r === 'support'
const lienMatchup = (c: ChampionCatalogue, role: RoleId, e: EntreeMatchup) =>
  DUO(role) ? lien('guides', c.id, role, 'matchups', e.role, e.adversaire.nom) : lien('guides', c.id, role, 'matchups', e.adversaire.nom)

function Matchups({ c, role, cible }: { c: ChampionCatalogue; role: RoleId; cible: string[] }) {
  const groupes = useMemo(() => groupesMatchups(c, role), [c, role])
  const [q, setQ] = useState('')
  // Cible : [nom] (top, mid, jungle) ou [rôle adverse, nom] (bot, support). Les anciennes adresses n'ont que le nom.
  if (cible.length > 0) {
    const [roleAdv, nom] = cible.length > 1 && estRole(cible[0]) ? [cible[0], cible[1]] : [undefined, cible[0]]
    const pareil = (e: EntreeMatchup) => slug(e.adversaire.nom) === slug(nom) || e.adversaire.id === nom.toLowerCase()
    const toutes = groupes.flatMap((g) => g.entrees)
    const e = toutes.find((x) => pareil(x) && (!roleAdv || x.role === roleAdv)) ?? toutes.find(pareil)
    if (e) return <FicheMatchup c={c} role={role} e={e} groupe={groupes.find((g) => g.entrees.includes(e))!} />
    return <NonTrouve quoi="ce matchup" />
  }
  const total = groupes.reduce((n, g) => n + g.entrees.length, 0)
  const analyses = groupes.reduce((n, g) => n + g.entrees.filter((e) => e.statut === 'analyse').length, 0)
  return (
    <div className="grille" style={{ gap: 18 }}>
      <div className="carte-verre">
        <p className="discret" style={{ margin: 0 }}>
          {roleParId[role].angleMatchup} Adversaires construits depuis le catalogue des rôles : {nf(total)} fiches, dont {analyses} avec une analyse rédigée.
          Aucune statistique de victoire n’est affichée faute de source chiffrée accessible.
        </p>
        <div className="ligne" style={{ marginTop: 12 }}>
          <span className="statut analyse">{STATUTS.analyse}</span>
          <span className="statut statistique">{STATUTS.statistique} : aucune pour l’instant</span>
          <span className="statut a-documenter">{STATUTS['a-documenter']}</span>
        </div>
      </div>
      <label className="champ-icone">
        <span className="sr-only">Chercher un adversaire</span>
        <Search size={18} />
        <input className="champ" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher un adversaire…" autoComplete="off" spellCheck={false} data-testid="recherche-adversaire" />
      </label>
      {groupes.map((g) => <GroupeAdversaires key={g.id} c={c} role={role} g={g} q={q} effacer={() => setQ('')} />)}
    </div>
  )
}

function GroupeAdversaires({ c, role, g, q, effacer }: { c: ChampionCatalogue; role: RoleId; g: GroupeMatchups; q: string; effacer: () => void }) {
  const visibles = useMemo(() => {
    const ids = new Set(filtrerParNom(g.entrees.map((e) => e.adversaire), q).map((x) => x.id))
    return g.entrees.filter((e) => ids.has(e.adversaire.id))
  }, [g, q])
  return (
    <Apparition aria-label={g.titre} className="groupe-matchups">
      <h2 style={{ margin: '6px 0 4px' }}>{g.titre} <span className="tres-discret">({visibles.length})</span></h2>
      <p className="tres-discret" style={{ margin: '0 0 12px' }}>{g.explication}</p>
      {visibles.length === 0 ? (
        <p className="discret">Aucun adversaire ne correspond à « {q.trim()} ». <button type="button" className="lien-bouton" onClick={effacer}>Effacer la recherche</button></p>
      ) : (
        <div className="grille grille-adv" data-testid={`groupe-${g.id}`}>
          {visibles.map((e, i) => (
            <div key={e.adversaire.id} className="tuile-cadre centre" style={{ ['--i' as string]: Math.min(i, RANG_MAX) }}>
              <a className="tuile ligne-adv" href={lienMatchup(c, role, e)} data-adversaire={e.adversaire.id}>
                <Portrait riot={e.adversaire.riot} nom={e.adversaire.nom} url={portrait(e.adversaire.riot)} taille={36} couleur={couleurDe(e.adversaire.id)} />
                <span style={{ flex: 1, minWidth: 0 }}>
                  <strong className="ligne-adv-nom">{e.adversaire.nom}</strong>
                  <span className="ligne" style={{ gap: 6, marginTop: 3 }}>
                    <span className={'statut ' + e.statut}>{STATUTS[e.statut]}</span>
                    {e.analyse && <Difficulte niveau={e.analyse.difficulte} libelle={false} />}
                    {e.rare && <span className="tres-discret">rare</span>}
                    {!e.analyse && e.inverse && <span className="tres-discret">analyse inverse</span>}
                  </span>
                </span>
              </a>
              <BoutonFavori cle={cleMatchup(c.id, role, e.adversaire.nom, e.role)} libelle={`${c.nom} contre ${e.adversaire.nom}`} />
            </div>
          ))}
        </div>
      )}
    </Apparition>
  )
}

function FicheMatchup({ c, role, e, groupe }: { c: ChampionCatalogue; role: RoleId; e: EntreeMatchup; groupe: GroupeMatchups }) {
  const adv = e.adversaire
  const m = e.analyse
  const titre = `${c.nom} contre ${adv.nom}`
  return (
    <div className="grille" style={{ gap: 18 }}>
      <a className="tres-discret" href={lien('guides', c.id, role, 'matchups')}>‹ Tous les matchups de {c.nom} en {roleParId[role].nom}</a>
      <div className="carte-verre">
        <div className="ligne" style={{ justifyContent: 'space-between', flexWrap: 'nowrap', alignItems: 'flex-start' }}>
          <div className="ligne" style={{ gap: 10 }}>
            <Portrait riot={c.riot} nom={c.nom} url={portrait(c.riot)} taille={44} couleur={couleurDe(c.id)} prioritaire />
            <span className="tres-discret">contre</span>
            <Portrait riot={adv.riot} nom={adv.nom} url={portrait(adv.riot)} taille={44} couleur={couleurDe(adv.id)} prioritaire />
            <h2 style={{ margin: 0 }}>{titre}</h2>
          </div>
          <BoutonFavori cle={cleMatchup(c.id, role, adv.nom, e.role)} libelle={titre} />
        </div>
        <div className="ligne" style={{ margin: '12px 0 0' }}>
          <span className={'statut ' + e.statut}>{STATUTS[e.statut]}</span>
          <span className="etiquette">{groupe.titre}</span>
          {e.rare && <span className="etiquette">{adv.nom} joue rarement ce rôle</span>}
          {m && <span className="ligne" style={{ gap: 6 }}><span className="tres-discret">Difficulté estimée par le guide :</span><Difficulte niveau={m.difficulte} /></span>}
        </div>
        {m && <p style={{ fontSize: '1.05rem', margin: '14px 0 0' }}>{m.resume}</p>}
      </div>
      {m ? <AnalyseMatchup m={m} /> : <MatchupADocumenter c={c} role={role} e={e} />}
      {DUO(role) && (
        <div className="carte-verre">
          <h3>Le duo change le matchup</h3>
          <p className="discret" style={{ margin: 0 }}>
            En voie du bas, tu affrontes toujours deux adversaires.{' '}
            {e.role === 'support'
              ? `${adv.nom} décide souvent du moment où le combat commence ; le carry adverse fait l’essentiel des dégâts.`
              : `${adv.nom} fait l’essentiel des dégâts ; le support adverse décide souvent du moment où le combat commence.`}{' '}
            Avant d’échanger, regarde les deux, puis consulte aussi la liste « {groupe.id === 'carry' ? 'Support adverse' : 'Carry adverse'} ».
          </p>
        </div>
      )}
      {e.inverse && (
        <div className="carte-verre">
          <h3>Dans l’autre sens</h3>
          <p className="discret">
            Une analyse existe du point de vue de {adv.nom} ({roleParId[e.inverse.variante.role].nom}). Elle montre ce que ton adversaire cherche à faire, mais ne
            remplace pas des conseils écrits pour {c.nom}.
          </p>
          <a className="etiquette cyan" href={lien('guides', adv.id, e.inverse.variante.role, 'matchups', c.nom)}>Lire {adv.nom} contre {c.nom} ›</a>
        </div>
      )}
    </div>
  )
}

function AnalyseMatchup({ m }: { m: Matchup }) {
  return (
    <>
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
    </>
  )
}

function MatchupADocumenter({ c, role, e }: { c: ChampionCatalogue; role: RoleId; e: EntreeMatchup }) {
  return (
    <>
      <div className="carte-verre peu-documentee" data-testid="matchup-a-documenter">
        <h3 className="ligne" style={{ color: 'var(--laiton-2)' }}><Info size={18} /> Données insuffisantes</h3>
        <p className="discret" style={{ margin: 0 }}>
          Aucune analyse rédigée ni statistique sourcée pour {c.nom} contre {e.adversaire.nom} en {roleParId[role].nom}. Pas de difficulté ni de conseil inventés :
          voici les sorts officiels de {e.adversaire.nom}, avec leurs recharges, pour repérer toi-même les moments où il n’a plus son sort clé.
        </p>
      </div>
      <h3 style={{ margin: '4px 0 0' }}>Sorts de {e.adversaire.nom}</h3>
      <SortsOfficiels id={e.adversaire.id} />
      <p className="tres-discret" style={{ margin: 0 }}>
        <a className="lien" href={lien('guides', e.adversaire.id, e.role)}>Voir la fiche de {e.adversaire.nom} <ArrowRight size={13} style={{ verticalAlign: '-2px' }} /></a>
      </p>
    </>
  )
}
