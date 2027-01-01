import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Coins,
  Crown,
  Play,
  Sparkles,
  Star,
} from 'lucide-react';
import { audio } from '../game/audio';
import type { TranslationPack } from '../game/i18n';
import { getAirportForPuzzleLevel } from '../game/puzzle/puzzleEngine';
import {
  computeTerminalPerks,
  getNextZoneTier,
  getTerminalPrestige,
  getTotalTerminalLevels,
  MAX_TERMINAL_LEVELS,
  TERMINAL_ZONES,
} from '../game/puzzle/terminalData';
import type { PuzzleZoneId, SaveData } from '../game/types';
import { ConfettiCanvas } from './ConfettiCanvas';
import { CountryFlag } from './CountryFlag';

interface TerminalBuilderScreenProps {
  save: SaveData;
  t: TranslationPack;
  isRtl: boolean;
  onUpgradeZone: (zoneId: PuzzleZoneId) => number | null;
  onPlayPuzzle: () => void;
  onBack: () => void;
}

export function TerminalBuilderScreen({
  save,
  t,
  isRtl,
  onUpgradeZone,
  onPlayPuzzle,
  onBack,
}: TerminalBuilderScreenProps) {
  const [selectedZone, setSelectedZone] = useState<PuzzleZoneId>('checkin');
  const [confettiActive, setConfettiActive] = useState(false);
  const [celebrateBanner, setCelebrateBanner] = useState<string | null>(null);
  const [poppedZone, setPoppedZone] = useState<PuzzleZoneId | null>(null);

  const zones = save.puzzle.terminalZones;
  const totalLevels = useMemo(() => getTotalTerminalLevels(zones), [zones]);
  const prestige = useMemo(() => getTerminalPrestige(zones), [zones]);
  const perks = useMemo(() => computeTerminalPerks(zones), [zones]);
  const trophyAirport = useMemo(
    () => getAirportForPuzzleLevel(Math.max(1, save.puzzle.highestCleared || 1)),
    [save.puzzle.highestCleared],
  );

  const handleUpgrade = (zoneId: PuzzleZoneId) => {
    audio.unlock();
    const prevTier = prestige.tier;
    const newLv = onUpgradeZone(zoneId);
    if (!newLv) {
      audio.playLuggageBounce(0.3);
      return;
    }
    const zoneDef = TERMINAL_ZONES.find((z) => z.id === zoneId);
    const tierSpec = zoneDef?.tiers[newLv - 1];
    const nextTotal = totalLevels + 1;
    const reachedNewTier =
      (nextTotal === 4 && prevTier < 2) ||
      (nextTotal === 9 && prevTier < 3) ||
      (nextTotal === 15 && prevTier < 4) ||
      (nextTotal === 21 && prevTier < 5);

    if (reachedNewTier) {
      audio.playWin();
    } else {
      audio.playMissionClaim();
    }

    setSelectedZone(zoneId);
    setPoppedZone(zoneId);
    setConfettiActive(true);
    setCelebrateBanner(
      `${zoneDef?.emoji ?? '✨'} ${zoneDef?.name} Lv.${newLv} · ${tierSpec?.perkShort ?? ''}`,
    );

    window.setTimeout(() => setPoppedZone(null), 650);
    window.setTimeout(() => setConfettiActive(false), 1800);
    window.setTimeout(() => setCelebrateBanner(null), 2400);
  };

  const progressPct = Math.round((totalLevels / MAX_TERMINAL_LEVELS) * 100);
  const titleName = save.playerName.trim()
    ? `${save.playerName.trim()}'s Terminal`
    : t.myTerminal;

  return (
    <div className="terminal-screen" dir={isRtl ? 'rtl' : 'ltr'}>
      <ConfettiCanvas active={confettiActive} />

      {/* Top Bar */}
      <div className="terminal-topbar" dir="ltr">
        <button
          id="btn-terminal-back"
          className="icon-fab sm"
          onClick={() => {
            audio.playClick();
            onBack();
          }}
          aria-label={t.home}
        >
          <ArrowLeft size={18} />
        </button>

        <div className="terminal-title-group">
          <h1 className="terminal-heading">{titleName}</h1>
          <span className="terminal-tier-sub">
            <Crown size={11} color="#e09a00" fill="#ffbf21" />
            {prestige.title} ({totalLevels}/{MAX_TERMINAL_LEVELS})
          </span>
        </div>

        <div className="terminal-currencies">
          <span className="term-currency star">
            <Star size={13} fill="#ffbf21" color="#c98c04" />
            {save.puzzle.stars}
          </span>
          <span className="term-currency coin">
            <Coins size={13} fill="#ffcf2e" color="#c98c04" />
            {save.coins}
          </span>
        </div>
      </div>

      {/* Prestige Bar */}
      <div className="terminal-prestige-bar" dir="ltr">
        <div className="terminal-prestige-track">
          <div className="terminal-prestige-fill" style={{ width: `${progressPct}%` }} />
        </div>
        <div className="terminal-perk-summary">
          <span>🪙 ×{perks.coinMultiplier.toFixed(2)}</span>
          <span>↩ {perks.freeUndosPerLevel}</span>
          <span>🗼 {perks.queuePreviewCount}</span>
          <span>🧳 {perks.baseTraySlots}</span>
        </div>
      </div>

      {/* Interactive Illustrated Cel-Shaded Airport Diorama */}
      <div className="terminal-diorama-wrap" dir="ltr">
        {celebrateBanner && (
          <div className="terminal-celebrate-banner">
            <Sparkles size={15} />
            <span>{celebrateBanner}</span>
          </div>
        )}

        <svg
          viewBox="0 0 400 245"
          className="terminal-diorama-svg"
          role="img"
          aria-label="My NMB Airport Terminal Diorama"
        >
          <defs>
            <linearGradient id="termSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={prestige.skyTop} />
              <stop offset="100%" stopColor={prestige.skyBottom} />
            </linearGradient>
            <linearGradient id="termRunway" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={totalLevels >= 4 ? '#556582' : '#c9b38c'} />
              <stop offset="100%" stopColor={totalLevels >= 4 ? '#3d4a63' : '#b29970'} />
            </linearGradient>
          </defs>

          {/* Sky */}
          <rect x="0" y="0" width="400" height="140" fill="url(#termSky)" />

          {/* Sun / Golden glow */}
          <circle
            cx={prestige.tier >= 4 ? 320 : 68}
            cy={prestige.tier >= 4 ? 46 : 42}
            r={prestige.tier >= 4 ? 22 : 17}
            fill={prestige.tier >= 4 ? '#ffd166' : '#fff3b0'}
            stroke="#1b1f3e"
            strokeWidth="2"
          />

          {/* Soft Cartoon Clouds */}
          <g fill="#ffffff" stroke="#1b1f3e" strokeWidth="1.8" opacity="0.95">
            <path d="M 105 46 Q 112 32 128 34 Q 138 22 156 30 Q 168 30 170 46 Z" />
            <path d="M 225 36 Q 232 25 245 27 Q 254 18 268 25 Q 278 26 280 36 Z" />
          </g>

          {/* Distant Horizon Hills */}
          <path
            d="M 0 112 Q 70 86 155 104 Q 255 82 340 100 Q 375 94 400 102 L 400 135 L 0 135 Z"
            fill={prestige.tier >= 5 ? '#7568c9' : '#8fd6a5'}
            stroke="#1b1f3e"
            strokeWidth="2"
          />

          {/* Ground Lawn */}
          <rect x="0" y="116" width="400" height="130" fill={prestige.groundColor} />

          {/* Runway & Apron */}
          <path
            d="M 0 120 L 400 120 L 400 154 L 0 154 Z"
            fill="url(#termRunway)"
            stroke="#1b1f3e"
            strokeWidth="2"
          />
          {totalLevels >= 4 && (
            <line
              x1="12"
              y1="137"
              x2="388"
              y2="137"
              stroke="#ffffff"
              strokeWidth="3"
              strokeDasharray="16 14"
              strokeLinecap="round"
            />
          )}

          {/* Apron Taxi Pad */}
          <path
            d="M 30 154 L 370 154 L 392 245 L 8 245 Z"
            fill="#d6e2f2"
            stroke="#1b1f3e"
            strokeWidth="2"
          />
          <path
            d="M 110 154 L 90 245 M 290 154 L 310 245"
            stroke="#ffbf21"
            strokeWidth="2.4"
            strokeDasharray="8 6"
            opacity="0.8"
          />

          {/* ZONE 7: BOARDING GATES & PARKED NMB JETS */}
          <g className={poppedZone === 'gates' ? 'diorama-pop' : ''}>
            {zones.gates === 0 ? (
              <g>
                <rect x="168" y="106" width="72" height="14" rx="3" fill="#e5d5b5" stroke="#1b1f3e" strokeWidth="2" />
                <text x="204" y="116" textAnchor="middle" fontSize="8" fontWeight="800" fill="#1b1f3e">GATE 0</text>
              </g>
            ) : (
              <g>
                {/* Concourse Bridge */}
                <rect
                  x={zones.gates >= 2 ? 142 : 168}
                  y="98"
                  width={zones.gates >= 2 ? 124 : 72}
                  height="26"
                  rx="6"
                  fill={zones.gates >= 3 ? '#ef2c56' : '#3b82f6'}
                  stroke="#1b1f3e"
                  strokeWidth="2.2"
                />
                <rect
                  x={zones.gates >= 2 ? 150 : 176}
                  y="105"
                  width={zones.gates >= 2 ? 108 : 56}
                  height="11"
                  rx="3"
                  fill="#c7f0ff"
                  stroke="#1b1f3e"
                  strokeWidth="1.5"
                />
                {/* Parked NMB Jet */}
                <g transform="translate(178, 126)">
                  <ellipse cx="26" cy="10" rx="22" ry="6.5" fill="#ffffff" stroke="#1b1f3e" strokeWidth="2" />
                  <path d="M 8 8 L 2 1 L 12 3 Z" fill="#8a4df5" stroke="#1b1f3e" strokeWidth="1.8" />
                  <path d="M 22 10 L 34 19 L 27 19 L 17 11 Z" fill="#20cba1" stroke="#1b1f3e" strokeWidth="1.6" />
                  <circle cx="38" cy="9" r="2" fill="#1b1f3e" />
                </g>
                {zones.gates >= 3 && (
                  <g transform="translate(232, 126) scale(0.85)">
                    <ellipse cx="26" cy="10" rx="22" ry="6.5" fill="#fff7d6" stroke="#1b1f3e" strokeWidth="2" />
                    <path d="M 8 8 L 2 1 L 12 3 Z" fill="#ef2c56" stroke="#1b1f3e" strokeWidth="1.8" />
                  </g>
                )}
              </g>
            )}
          </g>

          {/* ZONE 2: CONTROL TOWER */}
          <g className={poppedZone === 'tower' ? 'diorama-pop' : ''}>
            {zones.tower === 0 ? (
              <g>
                <line x1="334" y1="118" x2="334" y2="86" stroke="#1b1f3e" strokeWidth="3" />
                <polygon points="334,88 352,92 334,98" fill="#ef2c56" stroke="#1b1f3e" strokeWidth="1.8" />
              </g>
            ) : (
              <g>
                {/* Tower Shaft */}
                <polygon
                  points={zones.tower >= 2 ? '320,122 346,122 341,66 325,66' : '323,122 343,122 339,80 327,80'}
                  fill="#ffffff"
                  stroke="#1b1f3e"
                  strokeWidth="2.2"
                />
                {/* Tower Cabin */}
                <polygon
                  points={
                    zones.tower >= 2
                      ? '312,66 354,66 348,50 318,50'
                      : '316,80 350,80 345,67 321,67'
                  }
                  fill="#8a4df5"
                  stroke="#1b1f3e"
                  strokeWidth="2.2"
                />
                <rect
                  x={zones.tower >= 2 ? 319 : 323}
                  y={zones.tower >= 2 ? 54 : 70}
                  width={zones.tower >= 2 ? 28 : 20}
                  height="8"
                  rx="2"
                  fill="#7ef3ff"
                  stroke="#1b1f3e"
                  strokeWidth="1.5"
                />
                {/* Radar Antenna / Beacon */}
                <line
                  x1="333"
                  y1={zones.tower >= 2 ? 50 : 67}
                  x2="333"
                  y2={zones.tower >= 3 ? 28 : 40}
                  stroke="#1b1f3e"
                  strokeWidth="2.5"
                />
                <circle
                  cx="333"
                  cy={zones.tower >= 3 ? 28 : 40}
                  r={zones.tower >= 3 ? 5.5 : 3.5}
                  fill={zones.tower >= 3 ? '#ffbf21' : '#ef2c56'}
                  stroke="#1b1f3e"
                  strokeWidth="1.8"
                />
                {zones.tower >= 3 && (
                  <circle cx="333" cy="28" r="11" fill="none" stroke="#ffbf21" strokeWidth="1.8" strokeDasharray="4 4" />
                )}
              </g>
            )}
          </g>

          {/* ZONE 5: SECURITY X-RAY */}
          <g className={poppedZone === 'security' ? 'diorama-pop' : ''}>
            {zones.security === 0 ? (
              <rect x="104" y="136" width="28" height="10" rx="3" fill="#ffbf21" stroke="#1b1f3e" strokeWidth="1.8" />
            ) : (
              <g>
                <rect
                  x="96"
                  y="112"
                  width={zones.security >= 2 ? 48 : 36}
                  height="32"
                  rx="8"
                  fill="#0ea5e9"
                  stroke="#1b1f3e"
                  strokeWidth="2.2"
                />
                <rect
                  x="104"
                  y="120"
                  width={zones.security >= 2 ? 32 : 20}
                  height="16"
                  rx="4"
                  fill="#e0f7ff"
                  stroke="#1b1f3e"
                  strokeWidth="1.6"
                />
                {zones.security >= 3 && (
                  <circle cx="120" cy="108" r="6" fill="#38bdf8" stroke="#1b1f3e" strokeWidth="1.8" />
                )}
              </g>
            )}
          </g>

          {/* ZONE 1: CHECK-IN HALL */}
          <g className={poppedZone === 'checkin' ? 'diorama-pop' : ''}>
            {zones.checkin === 0 ? (
              <g>
                <rect x="52" y="158" width="60" height="32" rx="5" fill="#f7e6c4" stroke="#1b1f3e" strokeWidth="2" />
                <polygon points="48,160 82,144 116,160" fill="#e07a5f" stroke="#1b1f3e" strokeWidth="2" />
              </g>
            ) : (
              <g>
                <rect
                  x="38"
                  y={zones.checkin >= 3 ? 136 : 148}
                  width={zones.checkin >= 2 ? 92 : 76}
                  height={zones.checkin >= 3 ? 54 : 42}
                  rx="8"
                  fill="#ffffff"
                  stroke="#1b1f3e"
                  strokeWidth="2.4"
                />
                {/* Cobalt Curved Roof */}
                <path
                  d={
                    zones.checkin >= 3
                      ? 'M 32 142 Q 84 116 136 142 Z'
                      : 'M 34 152 Q 80 132 126 152 Z'
                  }
                  fill="#2b82f6"
                  stroke="#1b1f3e"
                  strokeWidth="2.2"
                />
                {/* Glass Windows */}
                <rect x="48" y="158" width="22" height="18" rx="3" fill="#9ee5ff" stroke="#1b1f3e" strokeWidth="1.6" />
                <rect x="76" y="158" width="22" height="18" rx="3" fill="#9ee5ff" stroke="#1b1f3e" strokeWidth="1.6" />
                {zones.checkin >= 2 && (
                  <rect x="104" y="158" width="18" height="18" rx="3" fill="#ffbf21" stroke="#1b1f3e" strokeWidth="1.6" />
                )}
              </g>
            )}
          </g>

          {/* ZONE 6: VIP LOUNGE */}
          <g className={poppedZone === 'lounge' ? 'diorama-pop' : ''}>
            {zones.lounge === 0 ? (
              <rect x="274" y="150" width="32" height="10" rx="3" fill="#d9a066" stroke="#1b1f3e" strokeWidth="1.8" />
            ) : (
              <g>
                <rect
                  x="262"
                  y={zones.lounge >= 3 ? 124 : 136}
                  width={zones.lounge >= 2 ? 64 : 50}
                  height={zones.lounge >= 3 ? 42 : 30}
                  rx="8"
                  fill="#ffbf21"
                  stroke="#1b1f3e"
                  strokeWidth="2.2"
                />
                <rect
                  x="270"
                  y={zones.lounge >= 3 ? 134 : 144}
                  width={zones.lounge >= 2 ? 48 : 34}
                  height="14"
                  rx="4"
                  fill="#fff7d6"
                  stroke="#1b1f3e"
                  strokeWidth="1.6"
                />
                {zones.lounge >= 2 && (
                  <text x="294" y="144" textAnchor="middle" fontSize="9" fontWeight="900" fill="#78350f">
                    VIP
                  </text>
                )}
                {zones.lounge >= 3 && (
                  <polygon
                    points="282,124 287,112 294,119 301,112 306,124"
                    fill="#ffdf5d"
                    stroke="#1b1f3e"
                    strokeWidth="1.8"
                  />
                )}
              </g>
            )}
          </g>

          {/* ZONE 4: DUTY-FREE CAFÉ */}
          <g className={poppedZone === 'cafe' ? 'diorama-pop' : ''}>
            {zones.cafe === 0 ? (
              <circle cx="250" cy="196" r="10" fill="#e5d5b5" stroke="#1b1f3e" strokeWidth="1.8" />
            ) : (
              <g>
                <rect
                  x="224"
                  y="174"
                  width={zones.cafe >= 2 ? 58 : 44}
                  height="34"
                  rx="7"
                  fill="#fff5e6"
                  stroke="#1b1f3e"
                  strokeWidth="2.2"
                />
                <path
                  d={
                    zones.cafe >= 2
                      ? 'M 220 176 L 286 176 L 282 164 L 224 164 Z'
                      : 'M 220 176 L 272 176 L 268 166 L 224 166 Z'
                  }
                  fill="#ff8a2b"
                  stroke="#1b1f3e"
                  strokeWidth="2"
                />
                <text x={zones.cafe >= 2 ? 253 : 246} y="196" textAnchor="middle" fontSize="13">
                  ☕
                </text>
              </g>
            )}
          </g>

          {/* ZONE 3: BAGGAGE CAROUSEL */}
          <g className={poppedZone === 'baggage' ? 'diorama-pop' : ''}>
            {zones.baggage === 0 ? (
              <rect x="148" y="200" width="38" height="16" rx="5" fill="#94a3b8" stroke="#1b1f3e" strokeWidth="2" />
            ) : (
              <g>
                <rect
                  x="130"
                  y="190"
                  width={zones.baggage >= 2 ? 78 : 62}
                  height="32"
                  rx="14"
                  fill="#20cba1"
                  stroke="#1b1f3e"
                  strokeWidth="2.2"
                />
                <rect
                  x="140"
                  y="198"
                  width={zones.baggage >= 2 ? 58 : 42}
                  height="16"
                  rx="8"
                  fill="#334155"
                  stroke="#1b1f3e"
                  strokeWidth="1.8"
                />
                {/* Tiny colored suitcases on carousel */}
                <rect x="148" y="201" width="9" height="9" rx="2" fill="#ef2c56" stroke="#1b1f3e" strokeWidth="1.2" />
                <rect x="165" y="201" width="9" height="9" rx="2" fill="#ffbf21" stroke="#1b1f3e" strokeWidth="1.2" />
                {zones.baggage >= 2 && (
                  <rect x="182" y="201" width="9" height="9" rx="2" fill="#2b82f6" stroke="#1b1f3e" strokeWidth="1.2" />
                )}
              </g>
            )}
          </g>

          {/* ZONE 8: LANDMARK PLAZA */}
          <g className={poppedZone === 'plaza' ? 'diorama-pop' : ''}>
            <ellipse
              cx="66"
              cy="220"
              rx={zones.plaza >= 2 ? 36 : 26}
              ry="14"
              fill={zones.plaza >= 1 ? '#fde2f3' : '#9ed99b'}
              stroke="#1b1f3e"
              strokeWidth="2"
            />
            {zones.plaza >= 1 && (
              <ellipse cx="66" cy="218" rx="18" ry="7" fill="#67e8f9" stroke="#1b1f3e" strokeWidth="1.6" />
            )}
            {zones.plaza >= 2 && (
              <g>
                <rect x="61" y="196" width="10" height="22" rx="2" fill="#ec4899" stroke="#1b1f3e" strokeWidth="1.8" />
                <circle cx="66" cy="193" r="8" fill="#ffbf21" stroke="#1b1f3e" strokeWidth="1.8" />
              </g>
            )}
            {zones.plaza >= 3 && (
              <text x="66" y="196" textAnchor="middle" fontSize="9" fontWeight="900" fill="#1b1f3e">
                ★
              </text>
            )}
          </g>

          {/* Interactive Zone Pins */}
          {TERMINAL_ZONES.map((z) => {
            const curLv = zones[z.id] ?? 0;
            const nextSpec = getNextZoneTier(z.id, curLv);
            const canBuy =
              nextSpec !== null &&
              save.puzzle.stars >= nextSpec.starCost &&
              save.coins >= nextSpec.coinCost;
            const isSelected = selectedZone === z.id;
            return (
              <g
                key={z.id}
                transform={`translate(${z.pinX}, ${z.pinY})`}
                onClick={() => {
                  audio.playGlobeTick();
                  setSelectedZone(z.id);
                }}
                style={{ cursor: 'pointer' }}
              >
                {canBuy && (
                  <circle
                    r="16"
                    fill="#20cba1"
                    opacity="0.32"
                    className="diorama-pin-pulse"
                  />
                )}
                <circle
                  r={isSelected ? 13 : 11}
                  fill={isSelected ? '#1b1f3e' : canBuy ? '#20cba1' : '#ffffff'}
                  stroke="#1b1f3e"
                  strokeWidth="2.2"
                />
                <text
                  y="4"
                  textAnchor="middle"
                  fontSize="11"
                  style={{ pointerEvents: 'none' }}
                >
                  {z.emoji}
                </text>
                {curLv > 0 && (
                  <g transform="translate(10, -10)">
                    <circle r="6" fill={curLv === 3 ? '#ffbf21' : z.accent} stroke="#1b1f3e" strokeWidth="1.5" />
                    <text
                      y="3"
                      textAnchor="middle"
                      fontSize="7.5"
                      fontWeight="900"
                      fill={curLv === 3 ? '#1b1f3e' : '#ffffff'}
                    >
                      {curLv}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>

        {/* Highest Conquered City Monument Badge */}
        {save.puzzle.highestCleared > 0 && (
          <div className="terminal-trophy-chip">
            <CountryFlag flag={trophyAirport.flag} size={15} title={trophyAirport.country} />
            <span>
              Best Bay: #{save.puzzle.highestCleared} · {trophyAirport.city}
            </span>
          </div>
        )}
      </div>

      {/* Scrollable Upgrade Cards */}
      <div className="terminal-zone-list">
        {TERMINAL_ZONES.map((z) => {
          const curLv = zones[z.id] ?? 0;
          const nextSpec = getNextZoneTier(z.id, curLv);
          const isMax = nextSpec === null;
          const canBuy =
            !isMax &&
            save.puzzle.stars >= nextSpec.starCost &&
            save.coins >= nextSpec.coinCost;
          const isSelected = selectedZone === z.id;

          return (
            <div
              key={z.id}
              className={`terminal-zone-card ${isSelected ? 'selected' : ''} ${canBuy ? 'affordable' : ''}`}
              onClick={() => setSelectedZone(z.id)}
            >
              <div
                className="zone-icon-badge"
                style={{ background: z.accent, boxShadow: `0 3px 0 ${z.darkAccent}` }}
              >
                <span>{z.emoji}</span>
              </div>

              <div className="zone-info">
                <div className="zone-title-row">
                  <span className="zone-name">{z.name}</span>
                  <div className="zone-pips">
                    {[1, 2, 3].map((pip) => (
                      <span
                        key={pip}
                        className={`zone-pip ${curLv >= pip ? 'lit' : ''}`}
                        style={curLv >= pip ? { background: z.accent } : undefined}
                      />
                    ))}
                  </div>
                </div>
                <p className="zone-desc">
                  {nextSpec
                    ? `${nextSpec.visualTitle}: ${nextSpec.perkShort}`
                    : `${z.tiers[2].visualTitle} · ${z.tiers[2].perkShort}`}
                </p>
              </div>

              {isMax ? (
                <div className="zone-max-pill">
                  <Check size={14} strokeWidth={3} />
                  <span>{t.maxLevel}</span>
                </div>
              ) : (
                <button
                  id={`btn-upgrade-${z.id}`}
                  type="button"
                  className={`zone-upgrade-btn ${canBuy ? 'ready' : 'locked'}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleUpgrade(z.id);
                  }}
                >
                  <span className="zone-cost-row">
                    <span>{nextSpec.starCost}★</span>
                    {nextSpec.coinCost > 0 && <span>{nextSpec.coinCost}🪙</span>}
                  </span>
                  <span className="zone-upgrade-lbl">{t.buildZone}</span>
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom Sticky Play CTA */}
      <div className="terminal-bottom-cta" dir="ltr">
        <button
          id="btn-terminal-play-puzzle"
          className="toy-btn toy-btn-primary"
          style={{ width: '100%' }}
          onClick={() => {
            audio.playClick();
            onPlayPuzzle();
          }}
        >
          <Play size={19} fill="currentColor" />
          <span>
            {t.playPuzzle} ({t.puzzleLevel} {save.puzzle.currentLevel})
          </span>
        </button>
      </div>
    </div>
  );
}
