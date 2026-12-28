interface TrolleyTransitionProps {
  active: boolean;
  label?: string;
}

function TrolleySVG({ flip = false, seed = 0 }: { flip?: boolean; seed?: number }) {
  const colors = [
    ['#3b7cff', '#ff7f1f', '#8b46f5'],
    ['#ff4287', '#ffcf2e', '#16c99b'],
    ['#8b46f5', '#3b7cff', '#ff6d1f'],
  ][seed % 3];

  return (
    <svg
      width="170"
      height="112"
      viewBox="0 0 170 112"
      style={{ transform: flip ? 'scaleX(-1)' : undefined, flexShrink: 0 }}
      aria-hidden="true"
    >
      {/* Suitcases, backpack, gift & cute peeking pet box stacked on trolley! */}
      {/* Tall purple/primary suitcase */}
      <rect x="26" y="34" width="46" height="54" rx="10" fill={colors[0]} stroke="#2a1f4d" strokeWidth="4.5" />
      <line x1="40" y1="44" x2="40" y2="78" stroke="rgba(255,255,255,0.45)" strokeWidth="4" strokeLinecap="round" />
      <line x1="58" y1="44" x2="58" y2="78" stroke="rgba(0,0,0,0.18)" strokeWidth="4" strokeLinecap="round" />
      <rect x="40" y="22" width="18" height="14" rx="4" fill="none" stroke="#2a1f4d" strokeWidth="4.5" />

      {/* Bright second suitcase stacked */}
      <rect x="70" y="48" width="44" height="40" rx="9" fill={colors[1]} stroke="#2a1f4d" strokeWidth="4.5" />
      <line x1="80" y1="62" x2="104" y2="62" stroke="rgba(255,255,255,0.5)" strokeWidth="4" strokeLinecap="round" />
      <line x1="80" y1="73" x2="104" y2="73" stroke="rgba(0,0,0,0.16)" strokeWidth="4" strokeLinecap="round" />

      {/* Cute peeking cat/pet box on top! */}
      <rect x="74" y="18" width="36" height="32" rx="8" fill={colors[2]} stroke="#2a1f4d" strokeWidth="4.2" />
      <circle cx="92" cy="18" r="10" fill="#fffdf8" stroke="#2a1f4d" strokeWidth="3.5" />
      <polygon points="82,12 85,4 90,11" fill="#fffdf8" stroke="#2a1f4d" strokeWidth="2.8" strokeLinejoin="round" />
      <polygon points="102,12 99,4 94,11" fill="#fffdf8" stroke="#2a1f4d" strokeWidth="2.8" strokeLinejoin="round" />
      <circle cx="88.5" cy="17.5" r="1.8" fill="#2a1f4d" />
      <circle cx="95.5" cy="17.5" r="1.8" fill="#2a1f4d" />
      <rect x="82" y="28" width="20" height="12" rx="3" fill="#2a1f4d" />
      <line x1="87" y1="28" x2="87" y2="40" stroke="#fffdf8" strokeWidth="2" />
      <line x1="92" y1="28" x2="92" y2="40" stroke="#fffdf8" strokeWidth="2" />
      <line x1="97" y1="28" x2="97" y2="40" stroke="#fffdf8" strokeWidth="2" />

      {/* Golf bag / backpack leaning on right */}
      <rect x="112" y="38" width="26" height="50" rx="10" fill="#ffcf2e" stroke="#2a1f4d" strokeWidth="4.5" />
      <rect x="118" y="54" width="16" height="22" rx="5" fill="#ef2c56" stroke="#2a1f4d" strokeWidth="3.2" />

      {/* Chrome trolley frame, push bar, bumper & wheels */}
      <path d="M18 30 H24 V86 H148" fill="none" stroke="#2a1f4d" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M14 28 H26" stroke="#ffcf2e" strokeWidth="6" strokeLinecap="round" />
      <rect x="18" y="82" width="132" height="11" rx="5.5" fill="#e2e8f0" stroke="#2a1f4d" strokeWidth="4" />
      <circle cx="42" cy="99" r="10" fill="#2a1f4d" />
      <circle cx="42" cy="99" r="4" fill="#ffcf2e" />
      <circle cx="128" cy="99" r="10" fill="#2a1f4d" />
      <circle cx="128" cy="99" r="4" fill="#ffcf2e" />
    </svg>
  );
}

export function TrolleyTransition({ active, label }: TrolleyTransitionProps) {
  if (!active) return null;
  return (
    <div className="trolley-transition" aria-hidden="true">
      <div className="trolley-lane top">
        <div className="trolley-track move-right">
          <TrolleySVG seed={0} />
          <TrolleySVG seed={1} />
          <TrolleySVG seed={2} />
        </div>
      </div>

      {label && <div className="trolley-label-pill">{label}</div>}

      <div className="trolley-lane bottom">
        <div className="trolley-track move-left">
          <TrolleySVG flip seed={2} />
          <TrolleySVG flip seed={0} />
          <TrolleySVG flip seed={1} />
        </div>
      </div>
    </div>
  );
}
