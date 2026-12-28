import { Maximize2, Minimize2, Play, SlidersHorizontal } from 'lucide-react';

interface StartScreenProps {
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onOpenSettings: () => void;
  onStart: () => void;
}

export function StartScreen({
  isFullscreen,
  onToggleFullscreen,
  onOpenSettings,
  onStart,
}: StartScreenProps) {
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

      {/* Center hero logo + Let the rush begin CTA */}
      <div className="start-center">
        <img
          src="./logo.png"
          alt="Luggage Rush"
          className="start-logo"
          draggable={false}
        />

        <p className="start-tagline">30 iconic airports · Tap, sort &amp; fly!</p>

        <button
          id="btn-start-rush"
          className="toy-btn toy-btn-primary start-cta"
          onClick={onStart}
        >
          <Play size={22} fill="currentColor" strokeWidth={2} />
          <span>Let the rush begin!</span>
        </button>
      </div>

      <p className="start-footer">NMB Studios · Never Met Before</p>
    </div>
  );
}
