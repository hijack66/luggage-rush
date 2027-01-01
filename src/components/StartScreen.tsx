import { useEffect, useState } from 'react';
import { Building2, Check, Flame, Pencil, Play, Puzzle, SlidersHorizontal, Star, User } from 'lucide-react';
import { audio } from '../game/audio';
import type { TranslationPack } from '../game/i18n';

interface StartScreenProps {
  playerName: string;
  puzzleLevel: number;
  puzzleStars: number;
  puzzleStreak: number;
  terminalUpgradeReady: boolean;
  t: TranslationPack;
  isRtl: boolean;
  onSaveName: (name: string) => void;
  onOpenSettings: () => void;
  onStart: () => void;
  onStartPuzzle: () => void;
  onOpenTerminal: () => void;
}

const SPARK_CLASSES = ['s0', 's1', 's2', 's3', 's4', 's5', 's6', 's7'];

export function StartScreen({
  playerName,
  puzzleLevel,
  puzzleStars,
  puzzleStreak,
  terminalUpgradeReady,
  t,
  isRtl,
  onSaveName,
  onOpenSettings,
  onStart,
  onStartPuzzle,
  onOpenTerminal,
}: StartScreenProps) {
  const [editing, setEditing] = useState(!playerName.trim());
  const [draft, setDraft] = useState(playerName);

  useEffect(() => {
    setDraft(playerName);
    if (!playerName.trim()) {
      setEditing(true);
    }
  }, [playerName]);

  // Synchronized soft landing thuds for the one-shot suitcase drop-and-bounce entrance
  useEffect(() => {
    const t1 = window.setTimeout(() => audio.playLuggageBounce(0.7), 490);
    const t2 = window.setTimeout(() => audio.playLuggageBounce(0.35), 820);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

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

      {/* Suitcase drops onto text, bounces twice, sparkles pop, then settles 100% static */}
      <div className="start-center">
        <div className="start-logo-stack" role="img" aria-label="Luggage Rush">
          <img
            src="./logo-suitcase.png"
            alt=""
            className="start-logo-suitcase"
            draggable={false}
          />
          <div className="start-logo-sparks" aria-hidden="true">
            {SPARK_CLASSES.map((s) => (
              <span key={s} className={`start-spark ${s}`} />
            ))}
          </div>
          <img
            src="./logo-text.png"
            alt=""
            className="start-logo-text"
            draggable={false}
          />
        </div>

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

        <div className="start-mode-row" dir={isRtl ? 'rtl' : 'ltr'}>
          <button
            id="btn-start-puzzle"
            className="toy-btn start-puzzle-btn"
            onClick={() => {
              if (editing) commitName();
              onStartPuzzle();
            }}
          >
            <Puzzle size={18} strokeWidth={2.4} />
            <span className="start-mode-label">
              {t.baggageJam}
              <small>
                {t.puzzleLevel} {puzzleLevel}
                {puzzleStreak > 0 && (
                  <span className="start-streak-inline">
                    {' '}
                    <Flame size={10} fill="#ffcf2e" color="#ffcf2e" />
                    {puzzleStreak}
                  </span>
                )}
              </small>
            </span>
          </button>

          <button
            id="btn-start-terminal"
            className={`toy-btn start-terminal-btn ${terminalUpgradeReady ? 'ready-pulse' : ''}`}
            onClick={() => {
              if (editing) commitName();
              onOpenTerminal();
            }}
          >
            <Building2 size={18} strokeWidth={2.3} />
            <span className="start-mode-label">
              {t.myTerminal}
              <small>
                <Star size={10} fill="#ffbf21" color="#c98c04" /> {puzzleStars}
              </small>
            </span>
            {terminalUpgradeReady && <span className="notif-dot" />}
          </button>
        </div>
      </div>

      <p className="start-footer">NMB Studios · Never Met Before</p>
    </div>
  );
}
