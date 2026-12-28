import { useState } from 'react';
import { LANGUAGE_OPTIONS, type LanguageCode, type TranslationPack } from '../game/i18n';
import type { Settings } from '../game/types';
import { CountryFlag } from './CountryFlag';

interface SettingsModalProps {
  settings: Settings;
  playerName: string;
  language: LanguageCode;
  t: TranslationPack;
  isRtl: boolean;
  onChangeName: (name: string) => void;
  onChangeLanguage: (lang: LanguageCode) => void;
  onChange: (next: Settings) => void;
  onResetProgress: () => void;
  onClose: () => void;
}

export function SettingsModal({
  settings,
  playerName,
  language,
  t,
  isRtl,
  onChangeName,
  onChangeLanguage,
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
      <div className="ticket-card" dir={isRtl ? 'rtl' : 'ltr'} onClick={(e) => e.stopPropagation()}>
        <div
          className="ticket-header"
          style={{ background: 'linear-gradient(135deg, #1a2238, #334155)' }}
        >
          <span className="ticket-header-left">NMB Studios</span>
          <span className="ticket-header-right">{t.settings}</span>
        </div>

        <div className="ticket-body" style={{ maxHeight: '78dvh', overflowY: 'auto' }}>
          {/* Passenger Name */}
          <div className="settings-name-box">
            <label htmlFor="settings-name-input" className="setting-label">
              {t.passengerName}
            </label>
            <input
              id="settings-name-input"
              type="text"
              maxLength={22}
              value={playerName}
              onChange={(e) => onChangeName(e.target.value)}
              placeholder={t.enterNamePlaceholder}
              className="settings-name-input"
            />
          </div>

          {/* Language Selection */}
          <div className="settings-lang-box">
            <div className="setting-label">{t.language}</div>
            <div className="setting-desc" style={{ marginBottom: 6 }}>
              {t.languageDesc}
            </div>
            <div className="lang-grid">
              {LANGUAGE_OPTIONS.map((opt) => {
                const active = opt.code === language;
                return (
                  <button
                    key={opt.code}
                    id={`btn-lang-${opt.code}`}
                    type="button"
                    className={`lang-pill ${active ? 'active' : ''}`}
                    onClick={() => onChangeLanguage(opt.code)}
                    aria-pressed={active}
                  >
                    <CountryFlag flag={opt.flag} size={16} title={opt.label} />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="settings-list">
            <div className="setting-row">
              <div>
                <div className="setting-label">{t.soundEffects}</div>
                <div className="setting-desc">{t.soundEffectsDesc}</div>
              </div>
              <button
                id="toggle-sfx"
                className={`toggle-switch ${settings.sfxEnabled ? 'on' : ''}`}
                onClick={() => toggle('sfxEnabled')}
                aria-label={t.soundEffects}
              >
                <span className="toggle-knob" />
              </button>
            </div>

            <div className="setting-row">
              <div>
                <div className="setting-label">{t.ambientMusic}</div>
                <div className="setting-desc">{t.ambientMusicDesc}</div>
              </div>
              <button
                id="toggle-music"
                className={`toggle-switch ${settings.musicEnabled ? 'on' : ''}`}
                onClick={() => toggle('musicEnabled')}
                aria-label={t.ambientMusic}
              >
                <span className="toggle-knob" />
              </button>
            </div>

            <div className="setting-row">
              <div>
                <div className="setting-label">{t.colorblindShapes}</div>
                <div className="setting-desc">{t.colorblindShapesDesc}</div>
              </div>
              <button
                id="toggle-shapes"
                className={`toggle-switch ${settings.colorblindShapes ? 'on' : ''}`}
                onClick={() => toggle('colorblindShapes')}
                aria-label={t.colorblindShapes}
              >
                <span className="toggle-knob" />
              </button>
            </div>

            <div className="setting-row">
              <div>
                <div className="setting-label">{t.reduceMotion}</div>
                <div className="setting-desc">{t.reduceMotionDesc}</div>
              </div>
              <button
                id="toggle-motion"
                className={`toggle-switch ${settings.reduceMotion ? 'on' : ''}`}
                onClick={() => toggle('reduceMotion')}
                aria-label={t.reduceMotion}
              >
                <span className="toggle-knob" />
              </button>
            </div>
          </div>

          <p className="setting-desc" style={{ marginBottom: 12 }}>
            {t.beltSpeedAutoNote}
          </p>

          <button
            id="btn-reset-progress"
            className={`toy-btn ${confirmReset ? 'toy-btn-primary' : 'toy-btn-soft'}`}
            style={{ width: '100%', padding: '11px 16px', fontSize: '0.9rem' }}
            onClick={() => {
              if (!confirmReset) {
                setConfirmReset(true);
                return;
              }
              onResetProgress();
              setConfirmReset(false);
            }}
          >
            {confirmReset ? t.resetConfirm : t.resetProgress}
          </button>

          <button
            id="btn-close-settings"
            className="toy-btn toy-btn-primary"
            style={{ width: '100%', marginTop: 10 }}
            onClick={onClose}
          >
            {t.done}
          </button>
        </div>
      </div>
    </div>
  );
}
