import { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Coins,
  Lock,
  Maximize2,
  Minimize2,
  Plane,
  Play,
  SlidersHorizontal,
  Star,
  Store,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { AIRPORTS, REGIONS } from '../game/airports';
import { audio } from '../game/audio';
import { GlobeScene } from '../game/GlobeScene';
import type { ProjectedGlobePin, StageRecord } from '../game/types';

interface GlobeScreenProps {
  selectedStage: number;
  unlockedStage: number;
  coins: number;
  equippedSkin: string;
  stageRecords: Record<string, StageRecord>;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onSelectStage: (stage: number) => void;
  onFly: (stage: number) => void;
  onQuickStart: () => void;
  onOpenShop: () => void;
  onOpenSettings: () => void;
}

export function GlobeScreen({
  selectedStage,
  unlockedStage,
  coins,
  equippedSkin,
  stageRecords,
  isFullscreen,
  onToggleFullscreen,
  onSelectStage,
  onFly,
  onQuickStart,
  onOpenShop,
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
    gs.applyParticleColors(equippedSkin);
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

  useEffect(() => {
    sceneRef.current?.applyParticleColors(equippedSkin);
  }, [equippedSkin]);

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
      {/* Top Bar */}
      <div className="globe-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            id="btn-globe-shop"
            className="globe-progress-pill shop-chip"
            onClick={onOpenShop}
            aria-label="Open luggage shop"
          >
            <Store size={15} />
            <Coins size={14} color="#e09a00" fill="#ffcf2e" />
            <span>{coins}</span>
          </button>
          <div className="globe-progress-pill compact-hide">
            <Star size={14} fill="#ffbf21" color="#ffbf21" />
            <span>
              {totalStars}/{AIRPORTS.length * 5}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <button
            id="btn-fullscreen"
            className="icon-fab sm"
            onClick={onToggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          >
            {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
          </button>
          <button
            id="btn-globe-settings"
            className="icon-fab sm"
            onClick={onOpenSettings}
            aria-label="Open settings"
          >
            <SlidersHorizontal size={19} />
          </button>
        </div>
      </div>

      {/* Centered Compact Luggage Rush Logo */}
      <div className="globe-logo-wrap" aria-hidden="true">
        <div className="globe-logo-handle" />
        <div className="globe-logo-badge">
          <span className="globe-logo-top">Luggage</span>{' '}
          <span className="globe-logo-bottom">Rush</span>
        </div>
      </div>

      {/* Clean Particle-Luggage 3D Globe with Iconic Landmarks */}
      <div ref={mountRef} className="scene-layer" />

      {/* Subtle Zoom Controls on Right Edge */}
      <div className="globe-zoom-rail">
        <button
          id="btn-zoom-in"
          className="zoom-btn"
          onClick={() => sceneRef.current?.zoomBy(-1.1)}
          aria-label="Zoom in"
        >
          <ZoomIn size={17} />
        </button>
        <button
          id="btn-zoom-out"
          className="zoom-btn"
          onClick={() => sceneRef.current?.zoomBy(1.1)}
          aria-label="Zoom out"
        >
          <ZoomOut size={17} />
        </button>
      </div>

      {/* Projected Clean City + Flag Pins */}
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

      {/* Bottom Stage Card with Region Tabs + 5 Stars + Actions */}
      <div className="globe-card ui-interactive">
        <div className="region-tabs" role="tablist" aria-label="World regions">
          {REGIONS.map((reg) => {
            const active = airport.region === reg.id;
            return (
              <button
                key={reg.id}
                role="tab"
                aria-selected={active}
                className={`region-tab ${active ? 'active' : ''}`}
                onClick={() => {
                  audio.playGlobeTick();
                  onSelectStage(reg.startStage);
                }}
              >
                <span>{reg.label}</span>
              </button>
            );
          })}
        </div>

        <p className="globe-card-stage">
          Stage {airport.stage} of {AIRPORTS.length} · {totalStars}/{AIRPORTS.length * 5}★
          {isLocked && ' · Locked'}
        </p>

        <div className="globe-card-nav">
          <button
            id="btn-globe-prev"
            className="nav-circle-btn"
            onClick={() => handleStep(-1)}
            disabled={selectedStage <= 1}
            aria-label="Previous airport"
          >
            <ChevronLeft size={21} strokeWidth={2.8} />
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
            <ChevronRight size={21} strokeWidth={2.8} />
          </button>
        </div>

        <div className="star-row" aria-label={`${record?.stars ?? 0} of 5 stars`}>
          {[1, 2, 3, 4, 5].map((s) => (
            <Star
              key={s}
              size={22}
              fill={(record?.stars ?? 0) >= s ? '#ffbf21' : '#e0d8ee'}
              color={(record?.stars ?? 0) >= s ? '#e09a00' : '#d2c9e2'}
              strokeWidth={1.6}
            />
          ))}
        </div>

        <p className="globe-card-meta">
          {airport.belts.length} belts · {airport.totalBags} bags ·{' '}
          {record ? `Best: ${record.bestScore}` : `Goal: ${airport.targetScore} pts`}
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
                <span>Clear Stage {airport.stage - 1} first</span>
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
              style={{ padding: '10px 16px', fontSize: '0.92rem' }}
              onClick={onQuickStart}
            >
              <Play size={15} fill="currentColor" />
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
