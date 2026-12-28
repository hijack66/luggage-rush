import type { TranslationPack } from '../game/i18n';
import type { AirportStage } from '../game/types';
import { CountryFlag } from './CountryFlag';

interface PauseModalProps {
  airport: AirportStage;
  t: TranslationPack;
  isRtl: boolean;
  onResume: () => void;
  onRestart: () => void;
  onSettings: () => void;
  onMap: () => void;
  onHome: () => void;
}

export function PauseModal({
  airport,
  t,
  isRtl,
  onResume,
  onRestart,
  onSettings,
  onMap,
  onHome,
}: PauseModalProps) {
  return (
    <div className="modal-backdrop">
      <div className="ticket-card" dir={isRtl ? 'rtl' : 'ltr'}>
        <div
          className="ticket-header"
          style={{
            background: `linear-gradient(135deg, ${airport.theme.bgTop}, ${airport.theme.accent})`,
          }}
        >
          <span className="ticket-header-left">{t.paused}</span>
          <span className="ticket-header-right" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <CountryFlag flag={airport.flag} size={16} title={airport.country} /> {airport.city}
          </span>
        </div>

        <div className="ticket-body">
          <h2 className="ticket-title">{t.beltOnHold}</h2>
          <p className="ticket-subtitle">{t.pausedCopy}</p>

          <button
            id="btn-resume"
            className="toy-btn toy-btn-primary"
            style={{ width: '100%' }}
            onClick={onResume}
          >
            {t.resume}
          </button>

          <div className="modal-btn-row">
            <button className="toy-btn toy-btn-soft" onClick={onRestart}>
              {t.restart}
            </button>
            <button className="toy-btn toy-btn-soft" onClick={onSettings}>
              {t.settings}
            </button>
          </div>

          <div className="modal-btn-row">
            <button className="toy-btn toy-btn-soft" onClick={onMap}>
              {t.airportMap}
            </button>
            <button className="toy-btn toy-btn-soft" onClick={onHome}>
              {t.home}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
