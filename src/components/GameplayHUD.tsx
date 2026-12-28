import { Flame, Pause, Plane, ShieldAlert, ShieldCheck, Timer, Zap } from 'lucide-react';
import type { TranslationPack } from '../game/i18n';
import { MapLandmarkSVG } from '../game/mapLandmarks';
import type { AirportStage, HudSnapshot } from '../game/types';
import { BoardingPasses } from './BoardingPasses';
import { CountryFlag } from './CountryFlag';
import { ShapeBadge } from './ShapeBadge';

interface GameplayHUDProps {
  hud: HudSnapshot;
  airport?: AirportStage;
  t: TranslationPack;
  colorblindShapes: boolean;
  isInteractive: boolean;
  onPause: () => void;
  onBeltTap: (beltId: string) => void;
  onRejectContraband: () => void;
  onActivateSlowMo: () => void;
}

export function GameplayHUD({
  hud,
  airport,
  t,
  colorblindShapes,
  isInteractive,
  onPause,
  onBeltTap,
  onRejectContraband,
  onActivateSlowMo,
}: GameplayHUDProps) {
  const vignetteClass = hud.slowMoActive
    ? 'slowmo'
    : hud.twistActive === 'golden_hour'
      ? 'golden'
      : hud.finalRushActive || hud.twistActive === 'turbo_surge'
        ? 'rush'
        : '';
  const slowMoReady = !hud.slowMoActive && hud.slowMoCharge >= 1;
  const slowMoPct = hud.slowMoActive
    ? Math.round(hud.slowMoLeft * 100)
    : Math.round(hud.slowMoCharge * 100);

  return (
    <div className={`ui-layer ${hud.feverActive ? 'fever-glow' : ''}`}>
      {/* Screen-edge atmospheric feedback overlays */}
      {vignetteClass && <div className={`hud-vignette ${vignetteClass}`} aria-hidden="true" />}
      {hud.twistActive === 'foggy_terminal' && (
        <div className="hud-fog-veil" aria-hidden="true" />
      )}

      {/* Top Bar */}
      <div className="hud-topbar">
        <div className="hud-pill passes-pill">
          <BoardingPasses passesLeft={hud.passesLeft} rippingIndex={hud.rippingPassIndex} />
        </div>

        <div className={`hud-pill score-pill ${hud.feverActive ? 'score-fever' : ''}`}>
          <div className="score-row">
            <span className="score-val">{hud.score}</span>
            {hud.isEndless && (
              <span className="chain-chip endless">∞ {hud.sortedCorrect}</span>
            )}
            {hud.feverActive ? (
              <span className="chain-chip fever">
                <Flame size={11} /> ×{hud.chain} 2×
              </span>
            ) : (
              hud.chain >= 2 && <span className="chain-chip">×{hud.chain}</span>
            )}
            {hud.finalRushActive && (
              <span className="chain-chip rush">
                <Zap size={10} /> RUSH
              </span>
            )}
          </div>
          <div className="progress-track">
            <div
              className={`progress-fill ${hud.finalRushActive ? 'rush-fill' : ''}`}
              style={{ width: `${Math.round(hud.progress * 100)}%` }}
            />
            <span
              className="progress-plane"
              style={{ left: `${Math.max(4, Math.min(96, hud.progress * 100))}%` }}
            >
              <Plane size={15} fill="currentColor" strokeWidth={1.8} />
            </span>
          </div>
        </div>

        <button id="btn-pause" className="pause-btn" onClick={onPause} aria-label={t.paused}>
          <Pause size={20} fill="currentColor" />
        </button>
      </div>

      {/* Subtle Visual Airport Landmark Reminder Badge (+ Twist indicator) */}
      {airport && isInteractive && (
        <div className="hud-right-stack">
          <div className="hud-landmark-chip" aria-label={`Current airport: ${airport.city}, ${airport.country}`}>
            <span className="hud-landmark-icon" aria-hidden="true">
              <MapLandmarkSVG kind={airport.landmark} accent={airport.theme.towerTrim} size={22} />
            </span>
            <CountryFlag flag={airport.flag} size={14} title={airport.country} />
            <span className="hud-landmark-city">{airport.city}</span>
          </div>
          {hud.twistLabel && (
            <div
              className={`hud-twist-pill ${hud.twistActive !== 'none' ? 'active' : ''}`}
              aria-label={`Terminal twist: ${hud.twistLabel}`}
            >
              {hud.twistLabel}
            </div>
          )}
        </div>
      )}

      {/* Clickable City+Flag Belt Signs */}
      {isInteractive && (
        <div className="bag-tags-layer">
          {hud.beltSigns.map((sign) => (
            <button
              key={sign.beltId}
              className={`belt-sign-btn belt-sign-${sign.side} ${sign.highlighted ? 'highlighted' : ''} ${
                sign.pulseRight ? 'pulse-right' : ''
              } ${sign.pulseWrong ? 'pulse-wrong' : ''}`}
              style={{
                top: sign.y,
                ...(sign.side === 'left'
                  ? { left: Math.max(10, sign.x - 52) }
                  : {
                      right: Math.max(
                        10,
                        (typeof window !== 'undefined' ? window.innerWidth : 420) - sign.x - 52,
                      ),
                    }),
                background: sign.color,
                color: sign.textColor,
              }}
              onClick={() => onBeltTap(sign.beltId)}
              aria-label={`Sort to ${sign.city}`}
            >
              {colorblindShapes && <ShapeBadge shape={sign.shape} color={sign.textColor} size={13} />}
              <CountryFlag flag={sign.flag} size={16} title={sign.city} />
              <span>{sign.city}</span>
              <span className="belt-hotkey">{sign.hotkey}</span>
            </button>
          ))}
        </div>
      )}

      {/* Glowing City Name Tags sitting BELOW each luggage item on the belt */}
      <div className="bag-tags-layer">
        {hud.tags.map((tag) => {
          const isMysteryHidden = tag.special === 'mystery' && !tag.revealed;
          const isContraband = tag.special === 'contraband';
          const isAirportItem = tag.special === 'airport_item';
          const glowColor = isAirportItem
            ? 'rgba(71, 85, 105, 0.5)'
            : isContraband
              ? 'rgba(239, 44, 86, 0.58)'
              : isMysteryHidden
                ? 'rgba(139, 70, 245, 0.52)'
                : `${tag.color}88`;
          return (
            <div
              key={tag.id}
              className={`floating-bag-tag tag-below ${tag.isActive ? 'active' : ''} ${
                isAirportItem
                  ? 'airport-item'
                  : isContraband
                    ? 'contraband'
                    : isMysteryHidden
                      ? 'mystery'
                      : tag.special
              }`}
              style={{
                left: tag.x,
                top: tag.y,
                transform: `translate(-50%, 0%) scale(${tag.scale})`,
              }}
            >
              <div
                className="tag-pill"
                style={{
                  background: isAirportItem ? '#334155' : undefined,
                  color: isAirportItem ? '#f8fafc' : undefined,
                  boxShadow: tag.isActive
                    ? `0 0 18px 4px ${glowColor}, 0 6px 16px rgba(17, 13, 38, 0.28), 0 0 0 3px #ffffff`
                    : `0 0 12px 2px ${glowColor}, 0 5px 12px rgba(17, 13, 38, 0.22), 0 0 0 2.5px #fffdf8`,
                }}
              >
                {isAirportItem ? (
                  <>
                    <ShieldCheck size={14} color="#38bdf8" />
                    <span>{t.airportItemChip}</span>
                  </>
                ) : isContraband ? (
                  <>
                    <ShieldAlert size={14} />
                    <span>{t.contrabandLabel}</span>
                  </>
                ) : isMysteryHidden ? (
                  <span>? ? ?</span>
                ) : (
                  <>
                    {colorblindShapes && (
                      <span className="tag-shape-chip" style={{ background: tag.color }}>
                        <ShapeBadge shape={tag.shape} color={tag.textColor} size={11} />
                      </span>
                    )}
                    <CountryFlag flag={tag.flag} size={16} title={tag.city} />
                    <span>{tag.city}</span>
                  </>
                )}
              </div>

              {isAirportItem && (
                <span className="tag-special-badge airport-pass">{t.airportItemSub}</span>
              )}
              {tag.special === 'vip' && (
                <>
                  <div className="tag-vip-bar">
                    <span style={{ width: `${Math.round(tag.vipProgress * 100)}%` }} />
                  </div>
                  <span className="tag-special-badge vip">★ VIP 2×</span>
                </>
              )}
              {tag.special === 'fragile' && (
                <span className="tag-special-badge fragile">FRAGILE +50</span>
              )}
              {isContraband && (
                <span className="tag-special-badge contraband">TAP TO REJECT</span>
              )}
            </div>
          );
        })}
      </div>

      {/* Center Countdown / Fever / Final Rush / Slow-Mo Banner */}
      {hud.bannerText && (
        <div className={`center-banner ${hud.bannerTone ? `tone-${hud.bannerTone}` : ''}`}>
          {hud.bannerText}
        </div>
      )}

      {/* Floating Score & Chain Popups */}
      {hud.popups.map((p) => (
        <div key={p.id} className="score-popup" style={{ left: p.x, top: p.y }}>
          <span className="score-popup-main" style={{ color: p.color }}>
            {p.text}
          </span>
          {p.subtext && <span className="score-popup-sub">{p.subtext}</span>}
        </div>
      ))}

      {/* Quick Reject Contraband Pill */}
      {isInteractive && hud.hasContrabandOnBelt && (
        <button
          id="btn-reject-contraband"
          className="reject-action-btn ui-interactive"
          onClick={onRejectContraband}
        >
          <ShieldAlert size={18} />
          <span>Reject contraband (Space)</span>
        </button>
      )}

      {/* Slow-Mo Power-Up Button (bottom-right, clear of side belts & check-in desk) */}
      {isInteractive && (
        <button
          id="btn-slowmo"
          type="button"
          className={`slowmo-fab ui-interactive ${slowMoReady ? 'ready' : ''} ${
            hud.slowMoActive ? 'active' : ''
          }`}
          style={{ ['--charge' as string]: `${slowMoPct}%` }}
          disabled={!slowMoReady}
          onClick={onActivateSlowMo}
          aria-label={t.slowMo}
        >
          <span className="slowmo-ring" aria-hidden="true" />
          <span className="slowmo-inner">
            <Timer size={18} strokeWidth={2.5} />
            <span className="slowmo-label">
              {hud.slowMoActive ? `${slowMoPct}%` : slowMoReady ? t.slowMoReady : `${slowMoPct}%`}
            </span>
          </span>
        </button>
      )}
    </div>
  );
}
