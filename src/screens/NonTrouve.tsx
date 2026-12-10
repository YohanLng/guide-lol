import { lien } from '../lib/router'

export function NonTrouve({ quoi = 'cette page' }: { quoi?: string }) {
  return (
    <div className="page" style={{ textAlign: 'center', paddingTop: 80 }}>
      <h1>Introuvable</h1>
      <p className="discret">Impossible de trouver {quoi}. Le lien est peut-être ancien.</p>
      <a className="etiquette laiton" href={lien()}>Retour à l'accueil</a>
    </div>
  )
}
