import type { AirportStage } from '../game/types';
import { CountryFlag } from './CountryFlag';

interface PauseModalProps {
  airport: AirportStage;
  onResume: () => void;
  onRestart: () => void;
  onSettings: () => void;
  onMap: () => void;
  onHome: () => void;
}

export function PauseModal({
  airport,
  onResume,
  onRestart,
  onSettings,
  onMap,
  onHome,
}: PauseModalProps) {
  return (
    <div className="modal-backdrop">
      <div className="ticket-card">
        <div
          className="ticket-header"
          style={{
            background: `linear-gradient(135deg, ${airport.theme.bgTop}, ${airport.theme.accent})`,
          }}
        >
          <span className="ticket-header-left">Paused</span>
          <span className="ticket-header-right" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <CountryFlag flag={airport.flag} size={16} title={airport.country} /> {airport.city}
          </span>
        </div>

        <div className="ticket-body">
          <h2 className="ticket-title">Belt on hold</h2>
          <p className="ticket-subtitle">Take a breather—your bags are waiting.</p>

          <button
            id="btn-resume"
            className="toy-btn toy-btn-primary"
            style={{ width: '100%' }}
            onClick={onResume}
          >
            Resume
          </button>

          <div className="modal-btn-row">
            <button className="toy-btn toy-btn-soft" onClick={onRestart}>
              Restart
            </button>
            <button className="toy-btn toy-btn-soft" onClick={onSettings}>
              Settings
            </button>
          </div>

          <div className="modal-btn-row">
            <button className="toy-btn toy-btn-soft" onClick={onMap}>
              Airport map
            </button>
            <button className="toy-btn toy-btn-soft" onClick={onHome}>
              Home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
