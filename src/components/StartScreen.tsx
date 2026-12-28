import { useEffect, useState } from 'react';
import { Check, Maximize2, Minimize2, Pencil, Play, SlidersHorizontal, User } from 'lucide-react';

interface StartScreenProps {
  playerName: string;
  isFullscreen: boolean;
  onSaveName: (name: string) => void;
  onToggleFullscreen: () => void;
  onOpenSettings: () => void;
  onStart: () => void;
}

export function StartScreen({
  playerName,
  isFullscreen,
  onSaveName,
  onToggleFullscreen,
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

      {/* Minimal top-right controls */}
      <div className="start-topbar">
        <button
          id="btn-start-fullscreen"
          className="icon-fab sm"
          onClick={onToggleFullscreen}
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
        >
          {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
        </button>
        <button
          id="btn-start-settings"
          className="icon-fab sm"
          onClick={onOpenSettings}
          aria-label="Open settings"
        >
          <SlidersHorizontal size={19} />
        </button>
      </div>

      {/* Center STATIC hero logo + Passenger Name + Let the rush begin CTA */}
      <div className="start-center">
        <img
          src="./logo.png"
          alt="Luggage Rush"
          className="start-logo"
          draggable={false}
        />

        <p className="start-tagline">30 iconic airports · Tap, sort &amp; fly!</p>

        {/* Initial setup player name section — remembered automatically, editable anytime */}
        {editing ? (
          <div className="start-name-card">
            <label htmlFor="player-name-input" className="start-name-label">
              <User size={13} />
              <span>Your name for your boarding pass</span>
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
                placeholder="Enter your name"
                className="start-name-input"
                autoComplete="given-name"
              />
              <button
                id="btn-save-player-name"
                type="button"
                className="start-name-save"
                onClick={commitName}
                aria-label="Save name"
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
            aria-label="Edit passenger name"
          >
            <User size={14} />
            <span>
              Passenger: <strong>{playerName.toUpperCase()}</strong>
            </span>
            <Pencil size={13} className="edit-icon" />
          </button>
        )}

        <button
          id="btn-start-rush"
          className="toy-btn toy-btn-primary start-cta"
          onClick={handleStartClick}
        >
          <Play size={22} fill="currentColor" strokeWidth={2} />
          <span>Let the rush begin!</span>
        </button>
      </div>

      <p className="start-footer">NMB Studios · Never Met Before</p>
    </div>
  );
}
