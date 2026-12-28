import { useEffect, useState } from 'react';
import { Check, Pencil, Play, SlidersHorizontal, User } from 'lucide-react';
import type { TranslationPack } from '../game/i18n';

interface StartScreenProps {
  playerName: string;
  t: TranslationPack;
  isRtl: boolean;
  onSaveName: (name: string) => void;
  onOpenSettings: () => void;
  onStart: () => void;
}

export function StartScreen({
  playerName,
  t,
  isRtl,
  onSaveName,
  onOpenSettings,
  onStart,
}: StartScreenProps) {
  const [editing, setEditing] = useState(!playerName.trim());
  const [draft, setDraft] = useState(playerName);

  useEffect(() => {
    setDraft(playerName);
    if (!playerName.trim()) {
      setEditing(true);
    }
  }, [playerName]);

  const commitName = () => {
    const clean = draft.trim().slice(0, 22);
    onSaveName(clean);
    if (clean) setEditing(false);
  };

  const handleStartClick = () => {
    if (editing) {
      const clean = draft.trim().slice(0, 22);
      onSaveName(clean);
      if (clean) setEditing(false);
    }
    onStart();
  };

  return (
    <div className="start-screen">
      {/* Subtle drifting clouds matching our pastel sky-blue & teal world map */}
      <div className="start-cloud c1" aria-hidden="true" />
      <div className="start-cloud c2" aria-hidden="true" />
      <div className="start-cloud c3" aria-hidden="true" />

      {/* Minimal top-right Settings button (fullscreen always on, no toggle) */}
      <div className="start-topbar">
        <button
          id="btn-start-settings"
          className="icon-fab sm"
          onClick={onOpenSettings}
          aria-label={t.settings}
        >
          <SlidersHorizontal size={19} />
        </button>
      </div>

      {/* Center STATIC hero logo + Passenger Name + Start CTA */}
      <div className="start-center">
        <img
          src="./logo.png"
          alt="Luggage Rush"
          className="start-logo"
          draggable={false}
        />

        <p className="start-tagline" dir={isRtl ? 'rtl' : 'ltr'}>
          {t.tagline}
        </p>

        {/* Initial setup player name section — remembered automatically, editable anytime */}
        {editing ? (
          <div className="start-name-card" dir={isRtl ? 'rtl' : 'ltr'}>
            <label htmlFor="player-name-input" className="start-name-label">
              <User size={13} />
              <span>{t.enterNameLabel}</span>
            </label>
            <div className="start-name-row">
              <input
                id="player-name-input"
                type="text"
                maxLength={22}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    commitName();
                  }
                }}
                placeholder={t.enterNamePlaceholder}
                className="start-name-input"
                autoComplete="given-name"
              />
              <button
                id="btn-save-player-name"
                type="button"
                className="start-name-save"
                onClick={commitName}
                aria-label={t.done}
              >
                <Check size={17} strokeWidth={2.8} />
              </button>
            </div>
          </div>
        ) : (
          <button
            id="btn-edit-player-name"
            type="button"
            className="start-name-chip"
            onClick={() => {
              setDraft(playerName);
              setEditing(true);
            }}
            aria-label={t.passengerName}
            dir={isRtl ? 'rtl' : 'ltr'}
          >
            <User size={14} />
            <span>
              {t.passengerLabel}: <strong>{playerName.toUpperCase()}</strong>
            </span>
            <Pencil size={13} className="edit-icon" />
          </button>
        )}

        <button
          id="btn-start-rush"
          className="toy-btn toy-btn-primary start-cta"
          onClick={handleStartClick}
          dir={isRtl ? 'rtl' : 'ltr'}
        >
          <Play size={22} fill="currentColor" strokeWidth={2} />
          <span>{t.startBtn}</span>
        </button>
      </div>

      <p className="start-footer">NMB Studios · Never Met Before</p>
    </div>
  );
}
