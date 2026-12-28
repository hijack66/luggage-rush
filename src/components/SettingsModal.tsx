import { useState } from 'react';
import type { Settings } from '../game/types';

interface SettingsModalProps {
  settings: Settings;
  playerName: string;
  onChangeName: (name: string) => void;
  onChange: (next: Settings) => void;
  onResetProgress: () => void;
  onClose: () => void;
}

export function SettingsModal({
  settings,
  playerName,
  onChangeName,
  onChange,
  onResetProgress,
  onClose,
}: SettingsModalProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const toggle = (key: 'sfxEnabled' | 'musicEnabled' | 'colorblindShapes' | 'reduceMotion') => {
    onChange({ ...settings, [key]: !settings[key] });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="ticket-card" onClick={(e) => e.stopPropagation()}>
        <div
          className="ticket-header"
          style={{ background: 'linear-gradient(135deg, #1a2238, #334155)' }}
        >
          <span className="ticket-header-left">NMB Studios</span>
          <span className="ticket-header-right">Settings</span>
        </div>

        <div className="ticket-body">
          <div className="settings-name-box">
            <label htmlFor="settings-name-input" className="setting-label">
              Passenger name
            </label>
            <input
              id="settings-name-input"
              type="text"
              maxLength={22}
              value={playerName}
              onChange={(e) => onChangeName(e.target.value)}
              placeholder="Enter your name"
              className="settings-name-input"
            />
          </div>

          <div className="settings-list">
            <div className="setting-row">
              <div>
                <div className="setting-label">Sound effects</div>
                <div className="setting-desc">PA chimes, suitcase bumps, pass rips</div>
              </div>
              <button
                id="toggle-sfx"
                className={`toggle-switch ${settings.sfxEnabled ? 'on' : ''}`}
                onClick={() => toggle('sfxEnabled')}
                aria-label="Toggle sound effects"
              >
                <span className="toggle-knob" />
              </button>
            </div>

            <div className="setting-row">
              <div>
                <div className="setting-label">Ambient music</div>
                <div className="setting-desc">Minimal calm airport atmosphere</div>
              </div>
              <button
                id="toggle-music"
                className={`toggle-switch ${settings.musicEnabled ? 'on' : ''}`}
                onClick={() => toggle('musicEnabled')}
                aria-label="Toggle music"
              >
                <span className="toggle-knob" />
              </button>
            </div>

            <div className="setting-row">
              <div>
                <div className="setting-label">Colorblind shapes</div>
                <div className="setting-desc">Show ● ▲ ■ ★ ◆ ⬟ on tags & belts</div>
              </div>
              <button
                id="toggle-shapes"
                className={`toggle-switch ${settings.colorblindShapes ? 'on' : ''}`}
                onClick={() => toggle('colorblindShapes')}
                aria-label="Toggle colorblind shapes"
              >
                <span className="toggle-knob" />
              </button>
            </div>

            <div className="setting-row">
              <div>
                <div className="setting-label">Reduce motion</div>
                <div className="setting-desc">Calmer bobbing & no screen shake</div>
              </div>
              <button
                id="toggle-motion"
                className={`toggle-switch ${settings.reduceMotion ? 'on' : ''}`}
                onClick={() => toggle('reduceMotion')}
                aria-label="Toggle reduce motion"
              >
                <span className="toggle-knob" />
              </button>
            </div>
          </div>

          <p className="setting-desc" style={{ marginBottom: 12 }}>
            Belt speed increases automatically as you advance through the 30 airports.
          </p>

          <button
            id="btn-reset-progress"
            className={`toy-btn ${confirmReset ? 'toy-btn-primary' : 'toy-btn-soft'}`}
            style={{ width: '100%', padding: '11px 16px', fontSize: '0.92rem' }}
            onClick={() => {
              if (!confirmReset) {
                setConfirmReset(true);
                return;
              }
              onResetProgress();
              setConfirmReset(false);
            }}
          >
            {confirmReset ? 'Tap again to erase all stars, coins & unlocks' : 'Reset saved progress'}
          </button>

          <button
            id="btn-close-settings"
            className="toy-btn toy-btn-primary"
            style={{ width: '100%', marginTop: 10 }}
            onClick={onClose}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
