import { useEffect, useRef, useState } from 'react';
import { Plane } from 'lucide-react';
import { AIRPORTS } from '../game/airports';
import { audio } from '../game/audio';
import type { AirportStage } from '../game/types';
import { BarcodeSVG, formatPassengerName, getBoardingMeta, MiniQRSVG } from './BriefingModal';
import { CountryFlag } from './CountryFlag';

interface TornPassGameOverProps {
  airport: AirportStage;
  playerName: string;
  onTearComplete: () => void;
}

// Serrated torn paper edge SVG spanning the full card width
function TornPaperEdge({ flip = false }: { flip?: boolean }) {
  const teeth: string[] = [];
  const count = 24;
  const w = 360;
  const step = w / count;
  if (!flip) {
    teeth.push(`M0,0 L${w},0 L${w},8`);
    for (let i = count; i >= 0; i--) {
      const x = i * step;
      const y = i % 2 === 0 ? 11 : 3;
      teeth.push(`L${x.toFixed(1)},${y}`);
    }
    teeth.push('Z');
  } else {
    teeth.push(`M0,12 L${w},12 L${w},4`);
    for (let i = count; i >= 0; i--) {
      const x = i * step;
      const y = i % 2 === 0 ? 1 : 9;
      teeth.push(`L${x.toFixed(1)},${y}`);
    }
    teeth.push('Z');
  }
  return (
    <svg
      viewBox={`0 0 ${w} 12`}
      preserveAspectRatio="none"
      className={`torn-edge-svg ${flip ? 'bottom' : 'top'}`}
      aria-hidden="true"
    >
      <path d={teeth.join(' ')} fill="#fffdf9" />
    </svg>
  );
}

// Dedicated Game Over animation: shows player's personalized boarding pass intact,
// then rips it in half EXACTLY along its perforated tear line with synchronized
// paper-ripping SFX before handing off to the falling-luggage cascade transition!
export function TornPassGameOver({
  airport,
  playerName,
  onTearComplete,
}: TornPassGameOverProps) {
  const [stage, setStage] = useState<'show' | 'tearing' | 'split'>('show');
  const onDoneRef = useRef(onTearComplete);
  onDoneRef.current = onTearComplete;

  const meta = getBoardingMeta(airport.stage);
  const primaryDest = airport.belts[0];
  const displayName = formatPassengerName(playerName);

  useEffect(() => {
    // 1. Brief clear view of personalized pass (380ms) -> start ripping along perforation!
    const t1 = window.setTimeout(() => {
      setStage('tearing');
      audio.playPaperRipLong();
      try { navigator.vibrate?.([40, 25, 55, 20, 80]); } catch { /* noop */ }
    }, 380);

    // 2. Full separation + curl once rip completes (~880ms rip)
    const t2 = window.setTimeout(() => {
      setStage('split');
    }, 1260);

    // 3. Hand off cleanly to falling-luggage pile transition AFTER pass is completely torn!
    const t3 = window.setTimeout(() => {
      onDoneRef.current();
    }, 1780);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, []);

  return (
    <div className="torn-pass-backdrop" role="status" aria-live="polite" aria-label="Boarding pass torn">
      <div className={`torn-pass-stage phase-${stage}`}>
        {/* TOP HALF — tears upward-left with paper curl & jagged bottom edge */}
        <div className="torn-half torn-top">
          <div className="torn-half-surface">
            <div
              className="bp-header"
              style={{
                background: `linear-gradient(135deg, ${airport.theme.bgTop}, ${airport.theme.accent})`,
              }}
            >
              <div className="bp-brand">
                <Plane size={17} strokeWidth={2.4} />
                <span>NMB AIR</span>
                <span className="bp-badge-class">EXPRESS</span>
              </div>
              <span className="bp-stage-pill">
                STAGE {airport.stage}/{AIRPORTS.length}
              </span>
            </div>

            <div className="bp-route-row">
              <div className="bp-airport-col">
                <span className="bp-field-label">DEPARTURE</span>
                <div className="bp-city-line">
                  <CountryFlag flag={airport.flag} size={20} title={airport.country} />
                  <strong>{airport.city}</strong>
                </div>
                <span className="bp-airport-sub">{airport.airportName}</span>
              </div>
              <div className="bp-route-arrow" aria-hidden="true">
                <Plane size={18} />
              </div>
              <div className="bp-airport-col right">
                <span className="bp-field-label">DESTINATION</span>
                <div className="bp-city-line right">
                  <CountryFlag flag={primaryDest.flag} size={20} title={primaryDest.city} />
                  <strong>{primaryDest.city}</strong>
                </div>
                <span className="bp-airport-sub">{meta.flight}</span>
              </div>
            </div>

            <div className="bp-meta-grid">
              <div className="bp-meta-cell wide">
                <span className="bp-field-label">PASSENGER</span>
                <span className="bp-field-val" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {displayName}
                </span>
              </div>
              <div className="bp-meta-cell">
                <span className="bp-field-label">FLIGHT</span>
                <span className="bp-field-val">{meta.flight}</span>
              </div>
              <div className="bp-meta-cell">
                <span className="bp-field-label">GATE</span>
                <span className="bp-field-val">{meta.gate}</span>
              </div>
              <div className="bp-meta-cell">
                <span className="bp-field-label">BOARDING</span>
                <span className="bp-field-val">{meta.boarding}</span>
              </div>
              <div className="bp-meta-cell">
                <span className="bp-field-label">SEAT</span>
                <span className="bp-field-val">{meta.seat}</span>
              </div>
            </div>
          </div>
          <TornPaperEdge />
        </div>

        {/* Perforation tear flash seam line (travels left -> right during rip!) */}
        {stage === 'show' && (
          <div className="torn-perf-preview" aria-hidden="true">
            <span className="bp-dash" />
          </div>
        )}
        {stage === 'tearing' && <div className="torn-seam-spark" aria-hidden="true" />}

        {/* BOTTOM HALF (STUB) — tears downward-right with realistic bend & jagged top edge */}
        <div className="torn-half torn-bottom">
          <TornPaperEdge flip />
          <div className="torn-half-surface bottom">
            <div className="torn-cancelled-stamp">CANCELLED</div>
            <div className="bp-code-strip" style={{ marginTop: 6, marginBottom: 4 }}>
              <div className="bp-barcode-wrap">
                <BarcodeSVG seed={airport.stage} />
                <span className="bp-code-caption">
                  {displayName} · {meta.flight} · {meta.gate}
                </span>
              </div>
              <MiniQRSVG seed={airport.stage} />
            </div>
            <div className="torn-stub-meta">
              <span>{meta.group}</span>
              <span>NO MORE PASSES</span>
            </div>
          </div>
        </div>
      </div>

      <p className="torn-status-caption">
        {stage === 'show' ? 'Flight missed!' : 'Boarding pass torn!'}
      </p>
    </div>
  );
}
