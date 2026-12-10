/** Carte schématique originale de la Faille de l'invocateur (dessin vectoriel, pas d'image Riot).
 * Repère : base bleue en bas à gauche, base rouge en haut à droite, rivière sur la diagonale y = x.
 * Chaque zone cliquable porte un data-zone qui correspond à un id de src/data/carte.ts. */

interface Props {
  active?: string
  onSelect: (id: string) => void
  nomZone: (id: string) => string
}

// Symétrie de la carte : la moitié rouge est le reflet de la bleue par rapport à la diagonale (x, y) -> (y, x).
const miroir = (pts: [number, number][]) => pts.map(([x, y]) => [y, x] as [number, number])
const toursBleues: [number, number][] = [
  [70, 720], [70, 520], [70, 300], // top
  [250, 750], [330, 670], [420, 580], // mid
  [280, 930], [480, 930], [700, 930], // bot
  [135, 845], [155, 865], // nexus
]
const inhibsBleus: [number, number][] = [[95, 780], [200, 800], [220, 905]]

export function CarteFaille({ active, onSelect, nomZone }: Props) {
  const zone = (id: string) => ({
    'data-zone': id,
    className: 'zone-svg' + (active === id ? ' active' : ''),
    role: 'button',
    tabIndex: 0,
    'aria-label': nomZone(id),
    'aria-pressed': active === id,
    onClick: () => onSelect(id),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        onSelect(id)
      }
    },
  })
  const titre = (id: string) => <title>{nomZone(id)}</title>

  return (
    <svg className="carte-faille" viewBox="0 0 1000 1000" role="group" aria-label="Carte schématique de la Faille de l'invocateur">
      <defs>
        <radialGradient id="sol" cx="50%" cy="50%" r="75%">
          <stop offset="0" stopColor="#1a2a22" />
          <stop offset="1" stopColor="#0d1512" />
        </radialGradient>
        <linearGradient id="eau" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2a6f8f" />
          <stop offset="1" stopColor="#1d4f75" />
        </linearGradient>
      </defs>
      <rect width="1000" height="1000" rx="34" fill="url(#sol)" />

      {/* Jungle (4 quarts) */}
      <g {...zone('jungle')}>
        {titre('jungle')}
        <polygon points="115,170 115,800 455,500" fill="#1f3a2a" />
        <polygon points="200,885 830,885 500,545" fill="#1f3a2a" />
        <polygon points="170,115 800,115 500,455" fill="#2d2a22" />
        <polygon points="885,200 885,830 545,500" fill="#2d2a22" />
      </g>

      {/* Rivière */}
      <g {...zone('riviere')}>
        {titre('riviere')}
        <path d="M95 95 L905 905" stroke="url(#eau)" strokeWidth="92" strokeLinecap="round" opacity=".85" />
      </g>

      {/* Voies */}
      <g {...zone('voie-top')}>
        {titre('voie-top')}
        <path d="M70 790 L70 70 L790 70" stroke="#8a7a5a" strokeWidth="54" fill="none" strokeLinejoin="round" opacity=".75" />
      </g>
      <g {...zone('voie-bot')}>
        {titre('voie-bot')}
        <path d="M210 930 L930 930 L930 210" stroke="#8a7a5a" strokeWidth="54" fill="none" strokeLinejoin="round" opacity=".75" />
      </g>
      <g {...zone('voie-mid')}>
        {titre('voie-mid')}
        <path d="M185 815 L815 185" stroke="#b39a62" strokeWidth="58" strokeLinecap="round" opacity=".85" />
      </g>

      {/* Brousses */}
      <g {...zone('brousses')}>
        {titre('brousses')}
        {[[120, 120, 45], [880, 880, 45], [425, 345, 0], [345, 425, 0], [655, 575, 0], [575, 655, 0], [600, 410, 0], [410, 600, 0]].map(([x, y, r], i) => (
          <rect key={i} x={x - 26} y={y - 13} width="52" height="26" rx="13" fill="#3f8f4f" transform={`rotate(${r || -45} ${x} ${y})`} />
        ))}
      </g>

      {/* Buffs : bleu côté haut de la jungle bleue, rouge côté bas ; inversé pour l'équipe rouge */}
      <g {...zone('buff-bleu')}>
        {titre('buff-bleu')}
        <circle cx="230" cy="470" r="24" fill="#3a8ee6" stroke="#cfe6ff" strokeWidth="3" />
        <circle cx="770" cy="530" r="24" fill="#3a8ee6" stroke="#cfe6ff" strokeWidth="3" />
      </g>
      <g {...zone('buff-rouge')}>
        {titre('buff-rouge')}
        <circle cx="520" cy="770" r="24" fill="#d9503f" stroke="#ffd2c8" strokeWidth="3" />
        <circle cx="480" cy="230" r="24" fill="#d9503f" stroke="#ffd2c8" strokeWidth="3" />
      </g>

      {/* Objectifs de rivière */}
      <g {...zone('fosse-baron')}>
        {titre('fosse-baron')}
        <circle cx="300" cy="300" r="52" fill="#3b2457" stroke="#b78cf0" strokeWidth="4" />
        <text x="300" y="309" textAnchor="middle" fontSize="26" fill="#e8dbff" fontWeight="700">B</text>
      </g>
      <g {...zone('larves')}>
        {titre('larves')}
        <circle cx="232" cy="352" r="20" fill="#5b3f8c" stroke="#d6c4ff" strokeWidth="2.5" />
        <text x="232" y="359" textAnchor="middle" fontSize="18" fill="#fff" fontWeight="700">L</text>
      </g>
      <g {...zone('heraut')}>
        {titre('heraut')}
        <circle cx="352" cy="232" r="20" fill="#5b3f8c" stroke="#d6c4ff" strokeWidth="2.5" />
        <text x="352" y="239" textAnchor="middle" fontSize="18" fill="#fff" fontWeight="700">H</text>
      </g>
      <g {...zone('fosse-dragon')}>
        {titre('fosse-dragon')}
        <circle cx="700" cy="700" r="52" fill="#5a2a1c" stroke="#f0a46a" strokeWidth="4" />
        <text x="700" y="709" textAnchor="middle" fontSize="26" fill="#ffe2c9" fontWeight="700">D</text>
      </g>
      <g {...zone('carapateur')}>
        {titre('carapateur')}
        <ellipse cx="405" cy="405" rx="18" ry="13" fill="#7fd6c8" stroke="#fff" strokeWidth="2" />
        <ellipse cx="595" cy="595" rx="18" ry="13" fill="#7fd6c8" stroke="#fff" strokeWidth="2" />
      </g>

      {/* Structures */}
      <g {...zone('tours')}>
        {titre('tours')}
        {toursBleues.map(([x, y], i) => (
          <rect key={'b' + i} x={x - 10} y={y - 10} width="20" height="20" rx="4" fill="#4b8df0" stroke="#e5efff" strokeWidth="2" transform={`rotate(45 ${x} ${y})`} />
        ))}
        {miroir(toursBleues).map(([x, y], i) => (
          <rect key={'r' + i} x={x - 10} y={y - 10} width="20" height="20" rx="4" fill="#e0524d" stroke="#ffe5e3" strokeWidth="2" transform={`rotate(45 ${x} ${y})`} />
        ))}
      </g>
      <g {...zone('inhibiteurs')}>
        {titre('inhibiteurs')}
        {inhibsBleus.map(([x, y], i) => <circle key={'b' + i} cx={x} cy={y} r="13" fill="#9fc3ff" stroke="#1b3a6b" strokeWidth="3" />)}
        {miroir(inhibsBleus).map(([x, y], i) => <circle key={'r' + i} cx={x} cy={y} r="13" fill="#ffb3ad" stroke="#6b1b1b" strokeWidth="3" />)}
      </g>
      <g {...zone('base-bleue')}>
        {titre('base-bleue')}
        <path d="M0 1000 L0 800 A200 200 0 0 1 200 1000 Z" fill="#1d3b6e" opacity=".9" />
      </g>
      <g {...zone('base-rouge')}>
        {titre('base-rouge')}
        <path d="M1000 0 L1000 200 A200 200 0 0 1 800 0 Z" fill="#6e1d24" opacity=".9" />
      </g>
      <g {...zone('nexus')}>
        {titre('nexus')}
        <polygon points="70,930 90,890 110,930 90,970" fill="#8fd0ff" stroke="#fff" strokeWidth="3" />
        <polygon points="930,70 910,110 890,70 910,30" fill="#ff9a8f" stroke="#fff" strokeWidth="3" />
      </g>

      {/* Légendes */}
      <text x="40" y="985" fontSize="22" fill="#cfe1ff" opacity=".8" fontWeight="600" pointerEvents="none">Base bleue</text>
      <text x="960" y="32" fontSize="22" fill="#ffd6d2" opacity=".8" fontWeight="600" textAnchor="end" pointerEvents="none">Base rouge</text>
      <text x="500" y="520" fontSize="24" fill="#fff6dd" opacity=".9" fontWeight="700" textAnchor="middle" pointerEvents="none" transform="rotate(-45 500 500)">MID</text>
    </svg>
  )
}
