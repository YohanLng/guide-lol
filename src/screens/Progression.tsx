import { useState } from 'react'
import { ArrowRight, Brain, CheckCircle2, NotebookPen, RotateCcw, XCircle } from 'lucide-react'
import { dictionnaire, progression, scenarios, type EtapeProgression } from '../data'
import { lien } from '../lib/router'
import { useProgression } from '../lib/stockage'
import { BandeauCouverture, BoutonFavori, Case, EnTeteSection, Fil } from '../ui/composants'
import { NonTrouve } from './NonTrouve'

const NIVEAUX: EtapeProgression['niveau'][] = ['Bases', 'Intermédiaire', 'Avancé']

export function useAvancement() {
  const { faits } = useProgression()
  const etapesFaites = progression.filter((e) => faits.includes('etape:' + e.id)).length
  const macroReussis = scenarios.filter((s) => faits.includes('macro:' + s.id)).length
  return { etapesFaites, total: progression.length, macroReussis, totalMacro: scenarios.length }
}

export function Progression() {
  const { estFait, basculer } = useProgression()
  const av = useAvancement()
  const prochaine = progression.find((e) => !estFait('etape:' + e.id))
  return (
    <div className="page">
      <EnTeteSection surtitre="Section 5 · Progression" titre="Ton parcours de mid">
        Une notion par session, puis deux parties pour l'appliquer. Coche une étape quand ses exercices sont réussis : ta progression est gardée sur cet appareil.
      </EnTeteSection>
      <BandeauCouverture section="progression" />
      <div className="grille grille-2" style={{ marginBottom: 26 }}>
        <div className="carte-verre">
          <div className="ligne" style={{ justifyContent: 'space-between' }}>
            <h3 style={{ margin: 0 }}>Parcours</h3>
            <span className="discret" data-testid="compteur-etapes">{av.etapesFaites} / {av.total} étapes</span>
          </div>
          <div className="barre-progression" style={{ margin: '12px 0' }}><div style={{ width: `${(av.etapesFaites / av.total) * 100}%` }} /></div>
          {prochaine ? (
            <a className="ligne etiquette laiton" href={lien('progression', prochaine.id)}>Prochaine étape : {prochaine.titre} <ArrowRight size={14} /></a>
          ) : (
            <span className="etiquette vert">Parcours terminé, bravo !</span>
          )}
        </div>
        <a className="tuile" href={lien('progression', 'macro')}>
          <div className="ligne" style={{ justifyContent: 'space-between' }}>
            <h3 className="ligne" style={{ margin: 0 }}><Brain size={20} color="var(--cyan)" /> Scénarios de macro</h3>
            <span className="discret">{av.macroReussis} / {av.totalMacro} réussis</span>
          </div>
          <p className="discret" style={{ margin: '10px 0 0' }}>Que ferais-tu à sa place ? Des situations de partie vues depuis le mid, avec la réponse expliquée.</p>
        </a>
        <a className="tuile" href={lien('progression', 'carnet')}>
          <h3 className="ligne" style={{ margin: 0 }}><NotebookPen size={20} color="var(--laiton)" /> Carnet de parties</h3>
          <p className="discret" style={{ margin: '10px 0 0' }}>Après chaque partie : morts évitables, vagues perdues et une leçon. Regarde ces chiffres baisser.</p>
        </a>
      </div>
      {NIVEAUX.map((n) => (
        <section key={n} style={{ marginBottom: 26 }}>
          <h2>{n}</h2>
          <div className="grille" style={{ gap: 10 }}>
            {progression.filter((e) => e.niveau === n).map((e) => {
              const fait = estFait('etape:' + e.id)
              const num = progression.indexOf(e) + 1
              return (
                <div key={e.id} className="tuile ligne" style={{ flexWrap: 'nowrap', gap: 14, opacity: fait ? 0.75 : 1 }}>
                  <Case cochee={fait} onClick={() => basculer('etape:' + e.id)} libelle={(fait ? 'Décocher : ' : 'Marquer comme faite : ') + e.titre} />
                  <a href={lien('progression', e.id)} style={{ flex: 1, minWidth: 0 }}>
                    <div className="tres-discret">Étape {num}</div>
                    <strong style={{ textDecoration: fait ? 'line-through' : 'none' }}>{e.titre}</strong>
                    <div className="discret" style={{ fontSize: '0.9rem' }}>{e.objectif}</div>
                  </a>
                  <ArrowRight size={18} color="var(--texte-3)" />
                </div>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}

export function Etape({ id }: { id: string }) {
  const { estFait, basculer } = useProgression()
  const e = progression.find((x) => x.id === id)
  if (!e) return <NonTrouve quoi="cette étape" />
  const i = progression.indexOf(e)
  const suivante = progression[i + 1]
  const termes = (e.termes ?? []).map((t) => dictionnaire.find((d) => d.id === t)).filter((t) => t !== undefined)
  const fait = estFait('etape:' + e.id)
  return (
    <div className="page" style={{ maxWidth: 860 }}>
      <Fil elements={[['Progression', lien('progression')], [`Étape ${i + 1}`]]} />
      <div className="ligne" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <span className="etiquette laiton">{e.niveau} · étape {i + 1} / {progression.length}</span>
          <h1 style={{ margin: '12px 0 6px' }}>{e.titre}</h1>
          <p className="discret" style={{ fontSize: '1.05rem' }}>{e.objectif}</p>
        </div>
        <BoutonFavori cle={`etape:${e.id}`} libelle={e.titre} />
      </div>
      <div className="carte-verre" style={{ marginBottom: 18 }}>
        {e.lecon.map((p, k) => <p key={k}>{p}</p>)}
      </div>
      <h2>Exercices</h2>
      <div className="grille" style={{ gap: 10, marginBottom: 18 }}>
        {e.exercices.map((x) => {
          const ok = estFait('exo:' + x.id)
          return (
            <div key={x.id} className="tuile ligne" style={{ alignItems: 'flex-start', flexWrap: 'nowrap', gap: 14 }}>
              <Case cochee={ok} onClick={() => basculer('exo:' + x.id)} libelle={(ok ? 'Décocher : ' : 'Exercice réussi : ') + x.titre} />
              <div>
                <div className="ligne"><strong>{x.titre}</strong><span className="etiquette">{x.duree}</span></div>
                <p className="discret" style={{ margin: '6px 0' }}>{x.consigne}</p>
                <p className="tres-discret" style={{ margin: 0 }}><strong style={{ color: 'var(--vert)' }}>Réussi si · </strong>{x.reussite}</p>
              </div>
            </div>
          )
        })}
      </div>
      {termes.length > 0 && (
        <>
          <h3>Termes utiles</h3>
          <div className="ligne" style={{ marginBottom: 22 }}>{termes.map((t) => <a key={t.id} className="etiquette cyan" href={lien('dictionnaire', t.id)}>{t.terme}</a>)}</div>
        </>
      )}
      <div className="ligne" style={{ justifyContent: 'space-between' }}>
        <button className="bouton-icone" style={{ color: fait ? 'var(--vert)' : 'var(--texte)' }} onClick={() => basculer('etape:' + e.id)} data-testid="valider-etape">
          <CheckCircle2 size={18} /> {fait ? 'Étape validée' : 'Valider cette étape'}
        </button>
        {suivante && <a className="bouton-icone" href={lien('progression', suivante.id)}>Étape suivante <ArrowRight size={16} /></a>}
      </div>
    </div>
  )
}

export function Macro({ id }: { id?: string }) {
  const { estFait, marquer } = useProgression()
  const [reponses, setReponses] = useState<Record<string, number>>({})
  const [rates, setRates] = useState<Record<string, boolean>>({}) // scénarios ratés pendant cette visite
  const liste = id ? scenarios.filter((s) => s.id === id) : scenarios
  if (id && liste.length === 0) return <NonTrouve quoi="ce scénario" />
  return (
    <div className="page" style={{ maxWidth: 900 }}>
      <Fil elements={[['Progression', lien('progression')], ['Scénarios de macro', id ? lien('progression', 'macro') : undefined], ...(id ? [[liste[0].titre] as [string]] : [])]} />
      <EnTeteSection surtitre="Progression · Macro" titre="Que fais-tu ?">
        Lis la situation, choisis. Les scénarios réussis du premier coup sont comptés dans ta progression.
      </EnTeteSection>
      <div className="grille" style={{ gap: 18 }}>
        {liste.map((s) => {
          const choix = reponses[s.id]
          const repondu = choix !== undefined
          return (
            <article key={s.id} className="carte-verre" id={'scenario-' + s.id}>
              <div className="ligne" style={{ justifyContent: 'space-between' }}>
                <a href={lien('progression', 'macro', s.id)}><h3 style={{ margin: 0 }}>{s.titre}</h3></a>
                <div className="ligne" style={{ gap: 6 }}>
                  {estFait('macro:' + s.id) && <span className="etiquette vert">Réussi</span>}
                  <BoutonFavori cle={`macro:${s.id}`} libelle={s.titre} />
                </div>
              </div>
              <p style={{ marginTop: 10 }}>{s.situation}</p>
              <p style={{ fontWeight: 650 }}>{s.question}</p>
              <div className="grille" style={{ gap: 8 }}>
                {s.options.map((o, k) => {
                  const montre = repondu && (k === choix || o.correct)
                  return (
                    <button
                      key={k}
                      className="tuile"
                      aria-disabled={repondu}
                      style={{
                        padding: 12, cursor: repondu ? 'default' : 'pointer',
                        borderColor: montre ? (o.correct ? 'var(--vert)' : 'var(--rouge)') : undefined,
                      }}
                      onClick={() => {
                        if (repondu) return
                        setReponses((r) => ({ ...r, [s.id]: k }))
                        if (o.correct && !rates[s.id]) marquer('macro:' + s.id)
                        if (!o.correct) setRates((r) => ({ ...r, [s.id]: true }))
                      }}
                    >
                      <div className="ligne" style={{ flexWrap: 'nowrap' }}>
                        {montre && (o.correct ? <CheckCircle2 size={18} color="var(--vert)" /> : <XCircle size={18} color="var(--rouge)" />)}
                        <span>{o.texte}</span>
                      </div>
                      {montre && <p className="discret" style={{ margin: '8px 0 0', fontSize: '0.9rem' }}>{o.explication}</p>}
                    </button>
                  )
                })}
              </div>
              <div role="status" className="sr-only">
                {repondu ? (s.options[choix].correct ? 'Bonne réponse. ' : 'Mauvaise réponse. ') + s.options[choix].explication : ''}
              </div>
              {repondu && (
                <div className="ligne" style={{ marginTop: 14, justifyContent: 'space-between' }}>
                  <p style={{ margin: 0, color: 'var(--laiton-2)' }}><strong>À retenir · </strong>{s.aRetenir}</p>
                  <button
                    className="bouton-icone"
                    onClick={() => {
                      setReponses((r) => {
                        const c = { ...r }
                        delete c[s.id]
                        return c
                      })
                    }}
                  >
                    <RotateCcw size={15} /> Rejouer
                  </button>
                </div>
              )}
            </article>
          )
        })}
      </div>
    </div>
  )
}
