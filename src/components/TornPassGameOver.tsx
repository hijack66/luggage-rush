import { useEffect, useRef, useState } from 'react';
import { Plane } from 'lucide-react';
import { AIRPORTS } from '../game/airports';
import { audio } from '../game/audio';
import type { TranslationPack } from '../game/i18n';
import type { AirportStage } from '../game/types';
import { BarcodeSVG, formatPassengerName, getBoardingMeta, MiniQRSVG } from './BriefingModal';
import { CountryFlag } from './CountryFlag';

interface TornPassGameOverProps {
  airport: AirportStage;
  playerName: string;
  t: TranslationPack;
  isRtl: boolean;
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
// plays authentic airport delayed-flight PA chime + announcement, rips the pass
// in half EXACTLY along its perforated tear line with synchronized paper-ripping
// SFX, then hands off to the falling-luggage cascade transition!
export function TornPassGameOver({
  airport,
  playerName,
  t,
  isRtl,
  onTearComplete,
}: TornPassGameOverProps) {
  const [stage, setStage] = useState<'show' | 'tearing' | 'split'>('show');
  const onDoneRef = useRef(onTearComplete);
  onDoneRef.current = onTearComplete;

  const seed = airport.isEndless ? 99 : airport.stage;
  const meta = getBoardingMeta(seed);
  const primaryDest = airport.belts[0];
  const displayName = formatPassengerName(playerName);

  useEffect(() => {
    // Play authentic delayed-flight PA chime & spoken announcement right on game over
    audio.playFlightDelayedAnnouncement(meta.flight);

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
  }, [meta.flight]);

  return (
    <div className="torn-pass-backdrop" role="status" aria-live="polite" aria-label={t.boardingPassTorn}>
      <div className={`torn-pass-stage phase-${stage}`} dir={isRtl ? 'rtl' : 'ltr'}>
        {/* TOP HALF — tears upward-left with paper curl & jagged bottom edge */}
        <div className="torn-half torn-top">
          <div className="torn-half-surface">
            <div
              className="bp-header"
              style={{
                background: airport.isBoss
                  ? 'linear-gradient(135deg, #f59e0b, #b45309)'
                  : `linear-gradient(135deg, ${airport.theme.bgTop}, ${airport.theme.accent})`,
              }}
            >
              <div className="bp-brand">
                <Plane size={17} strokeWidth={2.4} />
                <span>NMB AIR</span>
                <span className="bp-badge-class">
                  {airport.isBoss ? 'BOSS' : airport.isEndless ? 'ENDLESS' : 'EXPRESS'}
                </span>
              </div>
              <span className="bp-stage-pill">
                {airport.isEndless
                  ? t.endlessRush.toUpperCase()
                  : `${t.stageOf.toUpperCase()} ${airport.stage}/${AIRPORTS.length}`}
              </span>
            </div>

            <div className="bp-route-row" dir="ltr">
              <div className="bp-airport-col">
                <span className="bp-field-label">{t.departure}</span>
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
                <span className="bp-field-label">{t.destination}</span>
                <div className="bp-city-line right">
                  <CountryFlag flag={primaryDest.flag} size={20} title={primaryDest.city} />
                  <strong>{primaryDest.city}</strong>
                </div>
                <span className="bp-airport-sub">{meta.flight}</span>
              </div>
            </div>

            <div className="bp-meta-grid">
              <div className="bp-meta-cell wide">
                <span className="bp-field-label">{t.passenger}</span>
                <span className="bp-field-val" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {displayName}
                </span>
              </div>
              <div className="bp-meta-cell">
                <span className="bp-field-label">{t.flight}</span>
                <span className="bp-field-val">{meta.flight}</span>
              </div>
              <div className="bp-meta-cell">
                <span className="bp-field-label">{t.gate}</span>
                <span className="bp-field-val">{meta.gate}</span>
              </div>
              <div className="bp-meta-cell">
                <span className="bp-field-label">{t.boarding}</span>
                <span className="bp-field-val">{meta.boarding}</span>
              </div>
              <div className="bp-meta-cell">
                <span className="bp-field-label">{t.seat}</span>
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
            <div className="torn-cancelled-stamp">{t.cancelled}</div>
            <div className="bp-code-strip" dir="ltr" style={{ marginTop: 6, marginBottom: 4 }}>
              <div className="bp-barcode-wrap">
                <BarcodeSVG seed={seed} />
                <span className="bp-code-caption">
                  {displayName} · {meta.flight} · {meta.gate}
                </span>
              </div>
              <MiniQRSVG seed={seed} />
            </div>
            <div className="torn-stub-meta">
              <span>{meta.group}</span>
              <span>{t.noMorePasses}</span>
            </div>
          </div>
        </div>
      </div>

      <p className="torn-status-caption" dir={isRtl ? 'rtl' : 'ltr'}>
        {stage === 'show' ? t.flightMissed : t.boardingPassTorn}
      </p>
    </div>
  );
}
