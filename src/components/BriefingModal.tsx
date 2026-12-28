import { Plane } from 'lucide-react';
import { AIRPORTS, SPECIAL_DESCRIPTIONS, TWIST_DESCRIPTIONS } from '../game/airports';
import type { TranslationPack } from '../game/i18n';
import { getTierUnlockForStage } from '../game/spriteCatalog';
import type { AirportStage } from '../game/types';
import { CountryFlag } from './CountryFlag';
import { ShapeBadge } from './ShapeBadge';

interface BriefingModalProps {
  airport: AirportStage;
  playerName: string;
  t: TranslationPack;
  isRtl: boolean;
  colorblindShapes: boolean;
  onStart: () => void;
  onBack: () => void;
}

export function formatPassengerName(name: string): string {
  const clean = name.trim();
  return clean ? clean.toUpperCase() : 'CAPTAIN RUSH';
}

// Deterministic realistic boarding-pass fields per stage
export function getBoardingMeta(stage: number) {
  const flightNum = `NMB ${100 + stage * 3}`;
  const gateLetter = ['A', 'B', 'C', 'D'][stage % 4];
  const gateNum = String(((stage * 3) % 18) + 1).padStart(2, '0');
  const hour = String(7 + (stage % 12)).padStart(2, '0');
  const min = ['05', '15', '25', '35', '45', '55'][stage % 6];
  const seatRow = 6 + ((stage * 2) % 22);
  const seatCol = ['A', 'C', 'D', 'F'][stage % 4];
  const group = `GROUP ${1 + (stage % 3)}`;
  return {
    flight: flightNum,
    gate: `${gateLetter}${gateNum}`,
    boarding: `${hour}:${min}`,
    seat: `${seatRow}${seatCol}`,
    group,
  };
}

export function BarcodeSVG({ seed }: { seed: number }) {
  const bars: Array<{ x: number; w: number }> = [];
  let cx = 0;
  for (let i = 0; i < 36; i++) {
    const bit = ((seed * 31 + i * 17) % 7);
    const w = bit < 2 ? 2.4 : bit < 4 ? 1.5 : 0.9;
    bars.push({ x: cx, w });
    cx += w + (bit % 2 === 0 ? 1.8 : 1.1);
  }
  return (
    <svg viewBox={`0 0 ${cx} 28`} className="bp-barcode-svg" preserveAspectRatio="none" aria-hidden="true">
      {bars.map((b, i) => (
        <rect key={i} x={b.x} y={0} width={b.w} height={28} fill="#1a2238" rx="0.3" />
      ))}
    </svg>
  );
}

export function MiniQRSVG({ seed }: { seed: number }) {
  const cells: Array<{ x: number; y: number }> = [];
  for (let y = 0; y < 7; y++) {
    for (let x = 0; x < 7; x++) {
      const inCorner =
        (x < 2 && y < 2) || (x > 4 && y < 2) || (x < 2 && y > 4);
      if (inCorner || ((x * 7 + y * 13 + seed) % 3 === 0)) {
        cells.push({ x, y });
      }
    }
  }
  return (
    <svg viewBox="0 0 7 7" className="bp-qr-svg" aria-hidden="true">
      <rect width="7" height="7" fill="#ffffff" />
      {cells.map((c, i) => (
        <rect key={i} x={c.x} y={c.y} width={0.86} height={0.86} fill="#1a2238" rx="0.1" />
      ))}
    </svg>
  );
}

export function BriefingModal({
  airport,
  playerName,
  t,
  isRtl,
  colorblindShapes,
  onStart,
  onBack,
}: BriefingModalProps) {
  const introSpec = airport.introduces ? SPECIAL_DESCRIPTIONS[airport.introduces] : null;
  const twistMeta = airport.twist !== 'none' ? TWIST_DESCRIPTIONS[airport.twist] : null;
  const tierUnlock = airport.isEndless ? null : getTierUnlockForStage(airport.stage);
  const meta = getBoardingMeta(airport.isEndless ? 99 : airport.stage);
  const primaryDest = airport.belts[0];
  const displayName = formatPassengerName(playerName);

  return (
    <div className="modal-backdrop">
      <div className="boarding-card" dir={isRtl ? 'rtl' : 'ltr'}>
        {/* Airline Branding Header */}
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

        {/* Route Banner */}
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
            <span className="bp-airport-sub">
              +{Math.max(0, airport.belts.length - 1)}{' '}
              {airport.belts.length > 2 ? t.moreBelts : t.moreBelt}
            </span>
          </div>
        </div>

        {/* Realistic Boarding Info Grid */}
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
          <div className="bp-meta-cell">
            <span className="bp-field-label">{t.group}</span>
            <span className="bp-field-val bp-group-chip">{meta.group}</span>
          </div>
        </div>

        {/* Perforated Tear Line */}
        <div className="bp-perforation" aria-hidden="true">
          <span className="bp-notch left" />
          <span className="bp-dash" />
          <span className="bp-notch right" />
        </div>

        {/* Sort Belts Legend + Goals */}
        <div className="bp-body">
          <p className="bp-goal-line">{t.briefingGoal}</p>

          <div className="belt-legend-grid">
            {airport.belts.map((b) => (
              <div
                key={b.id}
                className="belt-legend-pill"
                style={{ background: b.color, color: b.textColor }}
              >
                {colorblindShapes && <ShapeBadge shape={b.shape} color={b.textColor} size={13} />}
                <CountryFlag flag={b.flag} size={17} title={b.city} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {b.city}
                </span>
              </div>
            ))}
          </div>

          {tierUnlock && (
            <div className="tier-unlock-box">
              <div className="tier-unlock-title">New Items Unlocked: {tierUnlock.title}</div>
              <div className="tier-unlock-row">
                {tierUnlock.previewIds.map((id) => (
                  <img
                    key={id}
                    src={`./sprites/${id}.png`}
                    alt=""
                    className="tier-preview-img"
                  />
                ))}
              </div>
            </div>
          )}

          {airport.isBoss && (
            <div className="special-callout">
              <span className="special-callout-badge" style={{ background: '#b45309' }}>
                {t.bossShift.toUpperCase()}
              </span>
              <span className="special-callout-text">
                <strong>+80🪙 · +60 {t.xpLabel}</strong> — Faster dispatch for a huge jackpot!
              </span>
            </div>
          )}

          {introSpec && (
            <div className="special-callout">
              <span className="special-callout-badge" style={{ background: introSpec.color }}>
                {airport.introduces === 'airport_item' ? t.airportItemChip : introSpec.badge}
              </span>
              <span className="special-callout-text">
                <strong>
                  {airport.introduces === 'airport_item' ? t.airportItemSub : introSpec.title}
                </strong>{' '}
                — {airport.introduces === 'airport_item' ? t.airportItemHint : introSpec.text}
              </span>
            </div>
          )}

          {twistMeta && !introSpec && (
            <div className="special-callout">
              <span className="special-callout-badge" style={{ background: twistMeta.color }}>
                {twistMeta.badge}
              </span>
              <span className="special-callout-text">
                <strong>{twistMeta.title}</strong> — {twistMeta.text}
              </span>
            </div>
          )}

          {/* Barcode & QR Stub */}
          <div className="bp-code-strip" dir="ltr">
            <div className="bp-barcode-wrap">
              <BarcodeSVG seed={airport.isEndless ? 99 : airport.stage} />
              <span className="bp-code-caption">
                {meta.flight} · {meta.gate} ·{' '}
                {airport.isEndless ? '∞' : airport.totalBags} {t.bagsLabel.toUpperCase()}
              </span>
            </div>
            <MiniQRSVG seed={airport.isEndless ? 99 : airport.stage} />
          </div>

          <button
            id="btn-start-belt"
            className="toy-btn toy-btn-primary"
            style={{ width: '100%' }}
            onClick={onStart}
          >
            {t.letRushBegin}
          </button>

          <button
            className="toy-btn toy-btn-soft"
            style={{ width: '100%', marginTop: 8, padding: '10px 18px', fontSize: '0.92rem' }}
            onClick={onBack}
          >
            {t.backToMap}
          </button>
        </div>
      </div>
    </div>
  );
}
