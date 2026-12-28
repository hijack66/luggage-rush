import { useState } from 'react';
import type { Difficulty, Settings } from '../game/types';

interface SettingsModalProps {
  settings: Settings;
  onChange: (next: Settings) => void;
  onResetProgress: () => void;
  onClose: () => void;
}

export function SettingsModal({
  settings,
  onChange,
  onResetProgress,
  onClose,
}: SettingsModalProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const toggle = (key: 'sfxEnabled' | 'musicEnabled' | 'colorblindShapes' | 'reduceMotion') => {
    onChange({ ...settings, [key]: !settings[key] });
  };

  const setDiff = (d: Difficulty) => {
    onChange({ ...settings, difficulty: d });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="ticket-card" onClick={(e) => e.stopPropagation()}>
        <div
          className="ticket-header"
          style={{ background: 'linear-gradient(135deg, #221d36, #433a6b)' }}
        >
          <span className="ticket-header-left">NMB Studios</span>
          <span className="ticket-header-right">Settings</span>
        </div>

        <div className="ticket-body">
          <div className="settings-list">
            <div className="setting-row">
              <div>
                <div className="setting-label">Sound effects</div>
                <div className="setting-desc">Chimes, belt whooshes, pass rips</div>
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
                <div className="setting-label">Arcade music</div>
                <div className="setting-desc">Upbeat procedural marimba loop</div>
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
                <div className="setting-label">Belt speed</div>
                <div className="setting-desc">Adjust pace & reaction time</div>
              </div>
              <div className="diff-group">
                {(['chill', 'normal', 'rush'] as Difficulty[]).map((d) => (
                  <button
                    key={d}
                    className={`diff-btn ${settings.difficulty === d ? 'active' : ''}`}
                    onClick={() => setDiff(d)}
                  >
                    {d === 'chill' ? 'Chill' : d === 'normal' ? 'Normal' : 'Rush'}
                  </button>
                ))}
              </div>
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
            {confirmReset ? 'Tap again to erase all stars & unlocks' : 'Reset saved progress'}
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
