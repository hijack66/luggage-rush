interface BoardingPassesProps {
  passesLeft: number; // 0..3
  rippingIndex: number | null;
  size?: 'sm' | 'lg';
}

export function BoardingPasses({ passesLeft, rippingIndex, size = 'sm' }: BoardingPassesProps) {
  const w = size === 'lg' ? 56 : 34;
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
            <svg width={w} height={h} viewBox="0 0 40 28" overflow="visible">
              {/* Left half of boarding pass */}
              <g className="pass-half pass-left">
                <path
                  d="M4 2 H20 L18 7 L21 12 L18 17 L21 22 L19 26 H4 A2.5 2.5 0 0 1 1.5 23.5 V16.5 A2.5 2.5 0 0 0 1.5 11.5 V4.5 A2.5 2.5 0 0 1 4 2 Z"
                  fill={spent ? '#cfc7de' : '#ef2c56'}
                />
                <path
                  d="M6.5 13.5 L15.5 9.5 L13.5 14 L15.5 18.5 Z"
                  fill="#ffffff"
                  opacity={spent ? 0.55 : 0.95}
                />
              </g>
              {/* Right stub of boarding pass */}
              <g className="pass-half pass-right">
                <path
                  d="M21 2 H36 A2.5 2.5 0 0 1 38.5 4.5 V11.5 A2.5 2.5 0 0 0 38.5 16.5 V23.5 A2.5 2.5 0 0 1 36 26 H20 L22 22 L19 17 L22 12 L19 7 Z"
                  fill={spent ? '#dcd4eb' : '#ffcf2e'}
                />
                <rect x="25" y="7" width="8" height="2.4" rx="1.2" fill="#221d36" opacity={spent ? 0.2 : 0.55} />
                <rect x="25" y="12" width="6" height="2.4" rx="1.2" fill="#221d36" opacity={spent ? 0.2 : 0.55} />
                <rect x="25" y="17" width="9" height="2.4" rx="1.2" fill="#221d36" opacity={spent ? 0.2 : 0.55} />
              </g>
            </svg>
          </div>
        );
      })}
    </div>
  );
}
