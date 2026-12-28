import { AIRPORTS, SPECIAL_DESCRIPTIONS } from '../game/airports';
import type { AirportStage } from '../game/types';
import { ShapeBadge } from './ShapeBadge';

interface BriefingModalProps {
  airport: AirportStage;
  colorblindShapes: boolean;
  onStart: () => void;
  onBack: () => void;
}

export function BriefingModal({
  airport,
  colorblindShapes,
  onStart,
  onBack,
}: BriefingModalProps) {
  const introSpec = airport.introduces ? SPECIAL_DESCRIPTIONS[airport.introduces] : null;

  return (
    <div className="modal-backdrop">
      <div className="ticket-card">
        <div
          className="ticket-header"
          style={{ background: `linear-gradient(135deg, ${airport.theme.bgTop}, ${airport.theme.accent})` }}
        >
          <span className="ticket-header-left">
            Stage {airport.stage} of {AIRPORTS.length}
          </span>
          <span className="ticket-header-right">
            {airport.flag} {airport.city}
          </span>
        </div>

        <div className="ticket-body">
          <h2 className="ticket-title">{airport.city}</h2>
          <p className="ticket-subtitle">
            {airport.country} · {airport.airportName}
          </p>
          <p className="ticket-copy">
            Watch the floating tag above each bag and sort fast! Hit <strong>×5</strong> for{' '}
            <strong>FEVER 2×</strong>. Goals: <strong>{airport.targetScore}</strong> pts &amp;{' '}
            <strong>×{airport.targetChain}</strong> chain for all <strong>5★</strong>.
          </p>

          <div className="ticket-divider" />

          <div className="belt-legend-grid">
            {airport.belts.map((b) => (
              <div
                key={b.id}
                className="belt-legend-pill"
                style={{ background: b.color, color: b.textColor }}
              >
                {colorblindShapes && <ShapeBadge shape={b.shape} color={b.textColor} size={13} />}
                <span>{b.flag}</span>
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {b.city}
                </span>
              </div>
            ))}
          </div>

          {introSpec && (
            <div className="special-callout">
              <span className="special-callout-badge" style={{ background: introSpec.color }}>
                {introSpec.badge}
              </span>
              <span className="special-callout-text">
                <strong>New: {introSpec.title}</strong> — {introSpec.text}
              </span>
            </div>
          )}

          <button
            id="btn-start-belt"
            className="toy-btn toy-btn-primary"
            style={{ width: '100%' }}
            onClick={onStart}
          >
            Start the belt
          </button>

          <button
            className="toy-btn toy-btn-soft"
            style={{ width: '100%', marginTop: 9, padding: '11px 18px', fontSize: '0.94rem' }}
            onClick={onBack}
          >
            Back to globe
          </button>
        </div>
      </div>
    </div>
  );
}
