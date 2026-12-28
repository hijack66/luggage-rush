import { useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Coins,
  Lock,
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
import type { TranslationPack } from '../game/i18n';
import type { StageRecord } from '../game/types';
import { CountryFlag } from './CountryFlag';
import { WorldMapView, type WorldMapHandle } from './WorldMapView';

interface GlobeScreenProps {
  selectedStage: number;
  unlockedStage: number;
  coins: number;
  equippedSkin: string;
  stageRecords: Record<string, StageRecord>;
  t: TranslationPack;
  isRtl: boolean;
  onSelectStage: (stage: number) => void;
  onOpenAirport: (stage: number) => void;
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
  t,
  isRtl,
  onSelectStage,
  onOpenAirport,
  onQuickStart,
  onOpenShop,
  onOpenSettings,
}: GlobeScreenProps) {
  const mapRef = useRef<WorldMapHandle | null>(null);

  const airport = AIRPORTS[Math.max(0, selectedStage - 1)];
  const highestUnlocked = AIRPORTS[Math.max(0, unlockedStage - 1)];
  const record = stageRecords[airport.id];
  const isLocked = airport.stage > unlockedStage;
  const totalStars = Object.values(stageRecords).reduce((sum, r) => sum + r.stars, 0);

  const handleStep = (delta: number) => {
    const next = Math.max(1, Math.min(AIRPORTS.length, selectedStage + delta));
    if (next !== selectedStage) {
      audio.playGlobeTick();
      onSelectStage(next);
    }
  };

  return (
    <div className="globe-screen world-map-bg">
      {/* Top Bar — always fullscreen, clean Settings button only */}
      <div className="globe-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            id="btn-globe-shop"
            className="globe-progress-pill shop-chip"
            onClick={onOpenShop}
            aria-label={t.shop}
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

        <button
          id="btn-globe-settings"
          className="icon-fab sm"
          onClick={onOpenSettings}
          aria-label={t.settings}
        >
          <SlidersHorizontal size={19} />
        </button>
      </div>

      {/* Spacious Bright Illustrated 2.5D World Map */}
      <WorldMapView
        ref={mapRef}
        selectedStage={selectedStage}
        unlockedStage={unlockedStage}
        equippedSkin={equippedSkin}
        stageRecords={stageRecords}
        onSelectStage={(s) => {
          audio.playGlobeTick();
          onSelectStage(s);
        }}
      />

      {/* Zoom Controls */}
      <div className="globe-zoom-rail">
        <button
          id="btn-zoom-in"
          className="zoom-btn"
          onClick={() => mapRef.current?.zoomBy(0.38)}
          aria-label="Zoom in"
        >
          <ZoomIn size={17} />
        </button>
        <button
          id="btn-zoom-out"
          className="zoom-btn"
          onClick={() => mapRef.current?.zoomBy(-0.38)}
          aria-label="Zoom out"
        >
          <ZoomOut size={17} />
        </button>
      </div>

      {/* Bottom Stage Card with Region Tabs + 5 Stars + Actions */}
      <div className="globe-card ui-interactive" dir={isRtl ? 'rtl' : 'ltr'}>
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
                <span>{t.regions[reg.id] ?? reg.label}</span>
              </button>
            );
          })}
        </div>

        <p className="globe-card-stage">
          {t.stageOf} {airport.stage} / {AIRPORTS.length} · {totalStars}/{AIRPORTS.length * 5}★
          {isLocked && ` · ${t.locked}`}
        </p>

        <div className="globe-card-nav" dir="ltr">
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
            <h2
              className="globe-card-title"
              style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
            >
              <CountryFlag flag={airport.flag} size={24} title={airport.country} />
              <span>{airport.city}</span>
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
          {airport.belts.length} {t.beltsLabel} · {airport.totalBags} {t.bagsLabel} ·{' '}
          {record ? `${t.bestLabel}: ${record.bestScore}` : `${t.goalLabel}: ${airport.targetScore}`}
        </p>

        <div className="globe-cta-stack">
          <button
            id="btn-open-airport"
            className={`toy-btn globe-card-cta ${isLocked ? 'toy-btn-locked' : 'toy-btn-primary'}`}
            disabled={isLocked}
            onClick={() => onOpenAirport(airport.stage)}
          >
            {isLocked ? (
              <>
                <Lock size={18} />
                <span>
                  {t.clearStageFirst} {airport.stage - 1}
                </span>
              </>
            ) : (
              <>
                <Plane size={19} />
                <span>
                  {t.sendBagsTo} {airport.city}
                </span>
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
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                {t.startCity}{' '}
                <CountryFlag flag={highestUnlocked.flag} size={16} title={highestUnlocked.country} />{' '}
                {highestUnlocked.city}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
