import { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Lock,
  Plane,
  Play,
  SlidersHorizontal,
  Star,
} from 'lucide-react';
import { AIRPORTS } from '../game/airports';
import { audio } from '../game/audio';
import { GlobeScene } from '../game/GlobeScene';
import type { ProjectedGlobePin, StageRecord } from '../game/types';

interface GlobeScreenProps {
  selectedStage: number;
  unlockedStage: number;
  stageRecords: Record<string, StageRecord>;
  onSelectStage: (stage: number) => void;
  onFly: (stage: number) => void;
  onQuickStart: () => void;
  onOpenSettings: () => void;
}

export function GlobeScreen({
  selectedStage,
  unlockedStage,
  stageRecords,
  onSelectStage,
  onFly,
  onQuickStart,
  onOpenSettings,
}: GlobeScreenProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<GlobeScene | null>(null);
  const [pins, setPins] = useState<ProjectedGlobePin[]>([]);

  const airport = AIRPORTS[Math.max(0, selectedStage - 1)];
  const highestUnlocked = AIRPORTS[Math.max(0, unlockedStage - 1)];
  const record = stageRecords[airport.id];
  const isLocked = airport.stage > unlockedStage;
  const totalStars = Object.values(stageRecords).reduce((sum, r) => sum + r.stars, 0);

  useEffect(() => {
    if (!mountRef.current) return;
    const gs = new GlobeScene(mountRef.current, {
      onPinsUpdate: setPins,
    });
    sceneRef.current = gs;
    gs.setSelectedStage(selectedStage, unlockedStage, stageRecords, false);
    return () => {
      gs.dispose();
      sceneRef.current = null;
    };
    // Mount once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    sceneRef.current?.setSelectedStage(selectedStage, unlockedStage, stageRecords, true);
  }, [selectedStage, unlockedStage, stageRecords]);

  const handleStep = (delta: number) => {
    const next = Math.max(1, Math.min(AIRPORTS.length, selectedStage + delta));
    if (next !== selectedStage) {
      audio.playGlobeTick();
      onSelectStage(next);
    }
  };

  return (
    <div
      className="globe-screen"
      style={{
        background: `linear-gradient(180deg, ${airport.theme.bgTop} 0%, ${airport.theme.bgBottom} 100%)`,
      }}
    >
      {/* Top Bar: Progress pill + Floating Luggage Rush Mini-Logo + Settings */}
      <div className="globe-topbar">
        <div className="globe-progress-pill">
          <Star size={15} fill="#ffbf21" color="#ffbf21" />
          <span>
            {totalStars}/{AIRPORTS.length * 3}
          </span>
          <span style={{ opacity: 0.35 }}>•</span>
          <span>
            {unlockedStage}/{AIRPORTS.length}
          </span>
        </div>

        <button
          id="btn-globe-settings"
          className="icon-fab"
          onClick={onOpenSettings}
          aria-label="Open settings"
        >
          <SlidersHorizontal size={21} />
        </button>
      </div>

      {/* Floating Luggage Rush Suitcase Logo */}
      <div className="globe-logo-wrap" aria-hidden="true">
        <div className="globe-logo-handle" />
        <div className="globe-logo-badge">
          <span className="globe-logo-top">Luggage</span>{' '}
          <span className="globe-logo-bottom">Rush</span>
        </div>
      </div>

      {/* 3D Interactive Luggage & Backpack Globe */}
      <div ref={mountRef} className="scene-layer" />

      {/* Projected City + Flag Pins */}
      <div className="globe-pins-layer">
        {pins.map((pin) => {
          if (!pin.visible) return null;
          return (
            <button
              key={pin.id}
              className={`globe-pin ${pin.selected ? 'selected' : pin.locked ? 'locked' : 'unlocked'}`}
              style={{ left: pin.x, top: pin.y }}
              onClick={() => {
                audio.playGlobeTick();
                onSelectStage(pin.stage);
              }}
              aria-label={`${pin.city} ${pin.locked ? '(Locked)' : '(Unlocked)'}`}
            >
              {pin.locked ? <Lock size={11} /> : <span>{pin.flag}</span>}
              <span>{pin.city}</span>
            </button>
          );
        })}
      </div>

      {/* Bottom Stage Card with BOTH "Tap to start" & "Fly to [City]" */}
      <div className="globe-card ui-interactive">
        <p className="globe-card-stage">
          Stage {airport.stage} of {AIRPORTS.length}
          {isLocked ? ' · Locked' : ' · Swipe the globe to pop bags!'}
        </p>

        <div className="globe-card-nav">
          <button
            id="btn-globe-prev"
            className="nav-circle-btn"
            onClick={() => handleStep(-1)}
            disabled={selectedStage <= 1}
            aria-label="Previous airport"
          >
            <ChevronLeft size={22} strokeWidth={2.8} />
          </button>

          <div style={{ flex: 1, minWidth: 0 }}>
            <h2 className="globe-card-title">
              {airport.flag} {airport.city}
            </h2>
            <p className="globe-card-subtitle">
              {airport.country} · {airport.airportName}
            </p>
          </div>

          <button
            id="btn-globe-next"
            className="nav-circle-btn"
            onClick={() => handleStep(1)}
            disabled={selectedStage >= AIRPORTS.length}
            aria-label="Next airport"
          >
            <ChevronRight size={22} strokeWidth={2.8} />
          </button>
        </div>

        <div className="star-row" aria-label={`${record?.stars ?? 0} of 3 stars`}>
          {[1, 2, 3].map((s) => (
            <Star
              key={s}
              size={25}
              fill={(record?.stars ?? 0) >= s ? '#ffbf21' : '#e0d8ee'}
              color={(record?.stars ?? 0) >= s ? '#e09a00' : '#d2c9e2'}
              strokeWidth={1.6}
            />
          ))}
        </div>

        <p className="globe-card-meta">
          {airport.belts.length} belts · {airport.totalBags} bags ·{' '}
          {record ? `Best: ${record.bestScore}` : 'Not played yet'}
        </p>

        <div className="globe-cta-stack">
          <button
            id="btn-fly-airport"
            className={`toy-btn globe-card-cta ${isLocked ? 'toy-btn-locked' : 'toy-btn-primary'}`}
            disabled={isLocked}
            onClick={() => onFly(airport.stage)}
          >
            {isLocked ? (
              <>
                <Lock size={18} />
                <span>Clear previous stage first</span>
              </>
            ) : (
              <>
                <Plane size={19} />
                <span>Fly to {airport.city}</span>
              </>
            )}
          </button>

          {selectedStage !== unlockedStage && (
            <button
              id="btn-tap-to-start"
              className="toy-btn toy-btn-soft globe-card-cta"
              style={{ padding: '11px 18px', fontSize: '0.95rem' }}
              onClick={onQuickStart}
            >
              <Play size={16} fill="currentColor" />
              <span>
                Tap to start {highestUnlocked.flag} {highestUnlocked.city}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
