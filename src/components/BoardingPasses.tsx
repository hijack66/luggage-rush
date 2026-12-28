interface BoardingPassesProps {
  passesLeft: number; // 0..3
  rippingIndex: number | null;
  size?: 'sm' | 'lg';
}

export function BoardingPasses({ passesLeft, rippingIndex, size = 'sm' }: BoardingPassesProps) {
  const w = size === 'lg' ? 60 : 36;
  const h = size === 'lg' ? 38 : 24;

  return (
    <div
      className="passes-row"
      style={{ display: 'inline-flex', alignItems: 'center', gap: size === 'lg' ? 10 : 5 }}
      aria-label={`${passesLeft} of 3 boarding passes intact`}
    >
      {[0, 1, 2].map((idx) => {
        const intact = idx < passesLeft;
        const ripping = rippingIndex === idx;
        const spent = !intact && !ripping;

        return (
          <div
            key={idx}
            className={`boarding-pass ${ripping ? 'ripping' : ''} ${spent ? 'spent' : ''}`}
            style={{ width: w, height: h }}
          >
            <svg width={w} height={h} viewBox="0 0 44 28" overflow="visible">
              {/* Left body of airline ticket */}
              <g className="pass-half pass-left">
                <path
                  d="M4 2 H27 L25.5 7 L28 12 L25.5 17 L28 22 L26.5 26 H4 A2.5 2.5 0 0 1 1.5 23.5 V16.5 A2.5 2.5 0 0 0 1.5 11.5 V4.5 A2.5 2.5 0 0 1 4 2 Z"
                  fill={spent ? '#e2e8f0' : '#ffffff'}
                  stroke={spent ? '#cbd5e1' : '#1a2238'}
                  strokeWidth="1.4"
                />
                {/* Airline color header strip */}
                <path
                  d="M4 2 H27 L25.9 6 H1.5 V4.5 A2.5 2.5 0 0 1 4 2 Z"
                  fill={spent ? '#cbd5e1' : '#ef2c56'}
                />
                {/* Mini airplane emblem */}
                <path
                  d="M6.5 14 L13 11.5 L11.5 14.5 L13 17.5 Z"
                  fill={spent ? '#94a3b8' : '#1a2238'}
                />
                <rect x="16" y="10.5" width="7" height="2" rx="1" fill={spent ? '#cbd5e1' : '#38bdf8'} />
                <rect x="16" y="14.5" width="5.5" height="2" rx="1" fill={spent ? '#cbd5e1' : '#94a3b8'} />
                <rect x="6" y="20" width="16" height="2.2" rx="1" fill={spent ? '#cbd5e1' : '#1a2238'} opacity={spent ? 0.3 : 0.72} />
              </g>

              {/* Right perforated barcode stub */}
              <g className="pass-half pass-right">
                <path
                  d="M28 2 H40 A2.5 2.5 0 0 1 42.5 4.5 V11.5 A2.5 2.5 0 0 0 42.5 16.5 V23.5 A2.5 2.5 0 0 1 40 26 H27.5 L29 22 L26.5 17 L29 12 L26.5 7 Z"
                  fill={spent ? '#e5e7eb' : '#ffcf2e'}
                  stroke={spent ? '#cbd5e1' : '#1a2238'}
                  strokeWidth="1.4"
                />
                {/* Mini crisp barcode lines */}
                <rect x="31.5" y="6.5" width="1.5" height="15" rx="0.5" fill={spent ? '#94a3b8' : '#1a2238'} />
                <rect x="34.2" y="6.5" width="1" height="15" rx="0.4" fill={spent ? '#94a3b8' : '#1a2238'} />
                <rect x="36.2" y="6.5" width="2" height="15" rx="0.5" fill={spent ? '#94a3b8' : '#1a2238'} />
                <rect x="39.2" y="6.5" width="1" height="15" rx="0.4" fill={spent ? '#94a3b8' : '#1a2238'} />
              </g>
            </svg>
          </div>
        );
      })}
    </div>
  );
}
