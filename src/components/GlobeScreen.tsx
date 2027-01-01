import { useRef } from 'react';
import {
  Award,
  ChevronLeft,
  ChevronRight,
  Coins,
  Crown,
  Infinity as InfinityIcon,
  Lock,
  Plane,
  Play,
  Puzzle,
  SlidersHorizontal,
  Star,
  Store,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { AIRPORTS, REGIONS, TWIST_DESCRIPTIONS } from '../game/airports';
import { audio } from '../game/audio';
import type { TranslationPack } from '../game/i18n';
import type { StageRecord } from '../game/types';
import { CountryFlag } from './CountryFlag';
import { WorldMapView, type WorldMapHandle } from './WorldMapView';

interface GlobeScreenProps {
  selectedStage: number;
  unlockedStage: number;
  coins: number;
  endlessBestScore: number;
  hasClaimableMission: boolean;
  equippedSkin: string;
  stageRecords: Record<string, StageRecord>;
  t: TranslationPack;
  isRtl: boolean;
  onSelectStage: (stage: number) => void;
  onOpenAirport: (stage: number) => void;
  onQuickStart: () => void;
  onStartEndless: () => void;
  onOpenPuzzle: () => void;
  onOpenMissions: () => void;
  onOpenShop: () => void;
  onOpenSettings: () => void;
}

export function GlobeScreen({
  selectedStage,
  unlockedStage,
  coins,
  endlessBestScore,
  hasClaimableMission,
  equippedSkin,
  stageRecords,
  t,
  isRtl,
  onSelectStage,
  onOpenAirport,
  onQuickStart,
  onStartEndless,
  onOpenPuzzle,
  onOpenMissions,
  onOpenShop,
  onOpenSettings,
}: GlobeScreenProps) {
  const mapRef = useRef<WorldMapHandle | null>(null);

  const airport = AIRPORTS[Math.max(0, selectedStage - 1)];
  const highestUnlocked = AIRPORTS[Math.max(0, unlockedStage - 1)];
  const record = stageRecords[airport.id];
  const isLocked = airport.stage > unlockedStage;
  const totalStars = Object.values(stageRecords).reduce((sum, r) => sum + r.stars, 0);
  const endlessUnlocked = unlockedStage >= 2;
  const twistMeta = airport.twist !== 'none' ? TWIST_DESCRIPTIONS[airport.twist] : null;

  const handleStep = (delta: number) => {
    const next = Math.max(1, Math.min(AIRPORTS.length, selectedStage + delta));
    if (next !== selectedStage) {
      audio.playGlobeTick();
      onSelectStage(next);
    }
  };

  return (
    <div className="globe-screen world-map-bg">
      {/* Top Bar — Shop + Missions + Baggage Jam + Settings (fits cleanly at 393px width) */}
      <div className="globe-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <button
            id="btn-globe-shop"
            className="globe-progress-pill shop-chip"
            onClick={onOpenShop}
            aria-label={t.shop}
          >
            <Store size={14} />
            <Coins size={13} color="#e09a00" fill="#ffcf2e" />
            <span>{coins}</span>
          </button>
          <button
            id="btn-globe-missions"
            className="globe-progress-pill missions-chip"
            onClick={onOpenMissions}
            aria-label={t.missions}
          >
            <Award size={14} color="#4f46e5" />
            <span>{t.missions}</span>
            {hasClaimableMission && <span className="notif-dot" aria-label="Reward ready" />}
          </button>
          <button
            id="btn-globe-puzzle"
            className="globe-progress-pill jam-chip"
            onClick={onOpenPuzzle}
            aria-label={t.baggageJam}
          >
            <Puzzle size={14} color="#7c3aed" />
            <span>Jam</span>
          </button>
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

      {/* Bottom Stage Card with Region Tabs + 5 Stars + Boss/Twist Badges + Actions */}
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

        <div className="globe-card-stage-row">
          <p className="globe-card-stage">
            {t.stageOf} {airport.stage} / {AIRPORTS.length} · {totalStars}/{AIRPORTS.length * 5}★
            {isLocked && ` · ${t.locked}`}
          </p>
          {(airport.isBoss || twistMeta) && (
            <div className="stage-badge-row">
              {airport.isBoss && (
                <span className="boss-badge">
                  <Crown size={10} /> BOSS +80🪙
                </span>
              )}
              {twistMeta && (
                <span
                  className="twist-badge"
                  style={{ background: twistMeta.color }}
                >
                  {twistMeta.badge}
                </span>
              )}
            </div>
          )}
        </div>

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

          <div className="globe-secondary-cta-row">
            {selectedStage !== unlockedStage && (
              <button
                id="btn-tap-to-start"
                className="toy-btn toy-btn-soft globe-card-cta"
                style={{ padding: '9px 12px', fontSize: '0.84rem', flex: 1 }}
                onClick={onQuickStart}
              >
                <Play size={14} fill="currentColor" />
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <CountryFlag flag={highestUnlocked.flag} size={14} title={highestUnlocked.country} />
                  {highestUnlocked.city}
                </span>
              </button>
            )}

            <button
              id="btn-endless-rush"
              className={`toy-btn endless-btn ${endlessUnlocked ? '' : 'toy-btn-locked'}`}
              style={{ flex: 1 }}
              disabled={!endlessUnlocked}
              onClick={onStartEndless}
              aria-label={t.endlessRush}
            >
              {endlessUnlocked ? (
                <>
                  <InfinityIcon size={16} strokeWidth={2.6} />
                  <span>
                    {t.endlessRush}
                    {endlessBestScore > 0 ? ` · ${endlessBestScore}` : ''}
                  </span>
                </>
              ) : (
                <>
                  <Lock size={14} />
                  <span>{t.clearStage1Endless}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
