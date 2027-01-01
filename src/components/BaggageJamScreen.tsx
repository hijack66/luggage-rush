import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Coins,
  Crown,
  Flame,
  Home,
  Lock,
  Magnet,
  Plus,
  RotateCcw,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  Star,
  Undo2,
} from 'lucide-react';
import { audio } from '../game/audio';
import type { TranslationPack } from '../game/i18n';
import {
  applyRescueSlot,
  applyShuffleBay,
  applyUndo,
  applyVipMagnet,
  cellKey,
  computePuzzleWinRewards,
  computeReachableBagPaths,
  generatePuzzleLevel,
  JAM_COLORS,
  type PuzzleState,
  type PuzzleWinSummary,
  tapGridBag,
} from '../game/puzzle/puzzleEngine';
import {
  computeTerminalPerks,
  hasAffordableTerminalUpgrade,
} from '../game/puzzle/terminalData';
import type { SaveData } from '../game/types';
import { ConfettiCanvas } from './ConfettiCanvas';
import { CountryFlag } from './CountryFlag';
import { ShapeBadge } from './ShapeBadge';

interface BaggageJamScreenProps {
  save: SaveData;
  t: TranslationPack;
  isRtl: boolean;
  onRecordWin: (level: number, summary: PuzzleWinSummary, isBoss: boolean) => {
    rankedUpTo?: string;
    newStreak: number;
    boosterGift?: 'undo' | 'shuffle' | 'magnet';
  };
  onRecordLoss: () => void;
  onConsumeBooster: (kind: 'undo' | 'shuffle' | 'magnet', coinCost: number) => boolean;
  onSpendRescue: (coinCost: number) => boolean;
  onOpenTerminal: () => void;
  onOpenSettings: () => void;
  onBackHome: () => void;
}

interface ToastPop {
  id: number;
  text: string;
  color: string;
}

const BOOSTER_COIN_COSTS = {
  undo: 25,
  shuffle: 45,
  magnet: 60,
} as const;

export function BaggageJamScreen({
  save,
  t,
  isRtl,
  onRecordWin,
  onRecordLoss,
  onConsumeBooster,
  onSpendRescue,
  onOpenTerminal,
  onOpenSettings,
  onBackHome,
}: BaggageJamScreenProps) {
  const perks = useMemo(
    () => computeTerminalPerks(save.puzzle.terminalZones),
    [save.puzzle.terminalZones],
  );

  const [levelNum, setLevelNum] = useState<number>(() => save.puzzle.currentLevel);
  const [state, setState] = useState<PuzzleState>(() =>
    generatePuzzleLevel(save.puzzle.currentLevel, perks),
  );
  const [wiggleKey, setWiggleKey] = useState<string | null>(null);
  const [trailKeys, setTrailKeys] = useState<Set<string>>(() => new Set());
  const [launchedSlots, setLaunchedSlots] = useState<number[]>([]);
  const [toasts, setToasts] = useState<ToastPop[]>([]);
  const [winInfo, setWinInfo] = useState<{
    summary: PuzzleWinSummary;
    rankedUpTo?: string;
    newStreak: number;
    boosterGift?: 'undo' | 'shuffle' | 'magnet';
  } | null>(null);

  const toastIdRef = useRef(1);
  const winRecordedRef = useRef(false);
  const lossRecordedRef = useRef(false);

  const pushToast = useCallback((text: string, color = '#20cba1') => {
    const id = toastIdRef.current++;
    setToasts((prev) => [...prev.slice(-2), { id, text, color }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 1350);
  }, []);

  const loadLevel = useCallback(
    (lv: number) => {
      winRecordedRef.current = false;
      lossRecordedRef.current = false;
      setWinInfo(null);
      setTrailKeys(new Set());
      setLaunchedSlots([]);
      setLevelNum(lv);
      setState(generatePuzzleLevel(lv, perks));
    },
    [perks],
  );

  // Handle Win / Loss state transitions once per run
  useEffect(() => {
    if (state.status === 'won' && !winRecordedRef.current) {
      winRecordedRef.current = true;
      audio.playWin();
      const summary = computePuzzleWinRewards(state, perks, save.puzzle.streak);
      const outcome = onRecordWin(state.level, summary, state.isBoss);
      setWinInfo({ summary, ...outcome });
    } else if (state.status === 'jammed' && !lossRecordedRef.current) {
      lossRecordedRef.current = true;
      audio.playLose();
      onRecordLoss();
    }
  }, [state, perks, save.puzzle.streak, onRecordWin, onRecordLoss]);

  const reachablePaths = useMemo(() => computeReachableBagPaths(state.grid), [state.grid]);

  const activeTrolleyColors = useMemo(() => {
    const set = new Set<string>();
    for (const tr of state.activeTrolleys) {
      if (tr && tr.bags.length < 3) set.add(tr.color);
    }
    return set;
  }, [state.activeTrolleys]);

  const terminalUpgradeReady = useMemo(
    () =>
      hasAffordableTerminalUpgrade(
        save.puzzle.terminalZones,
        save.puzzle.stars,
        save.coins,
      ),
    [save.puzzle.terminalZones, save.puzzle.stars, save.coins],
  );

  const handleTapCell = (r: number, c: number) => {
    if (state.status !== 'playing') return;
    audio.unlock();
    const cell = state.grid[r]?.[c];
    if (!cell || cell.kind !== 'bag') return;

    const k = cellKey(r, c);
    const isReachable = reachablePaths.has(k);
    if (!isReachable || cell.bag.chained) {
      audio.playLuggageBounce(0.32);
      setWiggleKey(k);
      window.setTimeout(() => setWiggleKey((cur) => (cur === k ? null : cur)), 340);
      if (cell.bag.chained) {
        pushToast('Clear a neighbor bag to snap strap!', '#ff8a2b');
      }
      return;
    }

    const next = tapGridBag(state, r, c, perks.trolleyBonusCoins);
    if (!next) {
      audio.playLuggageBounce(0.35);
      setWiggleKey(k);
      window.setTimeout(() => setWiggleKey((cur) => (cur === k ? null : cur)), 340);
      return;
    }

    const ev = next.lastEvent;
    // Animate exit path glow briefly
    if (ev && ev.exitPath.length > 0) {
      const trail = new Set(ev.exitPath.map(([pr, pc]) => cellKey(pr, pc)));
      setTrailKeys(trail);
      window.setTimeout(() => setTrailKeys(new Set()), 260);
    }

    // Play juicy layered audio feedback
    if (ev && ev.launchedTrolleySlots.length > 0) {
      audio.playCorrect(Math.min(10, next.comboCount + 2), ev.vipBonus > 0);
      setLaunchedSlots(ev.launchedTrolleySlots);
      window.setTimeout(() => setLaunchedSlots([]), 420);
      const cafeTip = perks.trolleyBonusCoins > 0 ? ` +${perks.trolleyBonusCoins}🪙` : '';
      pushToast(`Trolley Full!${cafeTip}`, '#20cba1');
    } else if (ev?.targetType === 'trolley') {
      audio.playCorrect(Math.min(10, next.comboCount + 1), ev.vipBonus > 0);
    } else {
      audio.playLuggageSlide();
    }

    if (ev && ev.revealedCells.length > 0) {
      audio.playMysteryReveal();
    }
    if (ev && ev.vipBonus > 0) {
      pushToast(`+${ev.vipBonus}🪙 VIP Bag!`, '#ffbf21');
    }
    if (ev && ev.unchainedCells.length > 0) {
      pushToast('Strap Snapped!', '#38bdf8');
    }

    setState(next);
  };

  const handleUndo = () => {
    if (state.undoStack.length === 0 || state.status === 'won') return;
    audio.unlock();
    if (state.freeUndosLeft > 0) {
      const next = applyUndo(state, true);
      if (next) {
        audio.playWhoosh();
        lossRecordedRef.current = false;
        setState(next);
      }
      return;
    }
    if (!onConsumeBooster('undo', BOOSTER_COIN_COSTS.undo)) {
      audio.playLuggageBounce(0.3);
      pushToast(`Need ${BOOSTER_COIN_COSTS.undo}🪙`, '#ef2c56');
      return;
    }
    const next = applyUndo(state, false);
    if (next) {
      audio.playWhoosh();
      lossRecordedRef.current = false;
      setState(next);
    }
  };

  const handleShuffle = () => {
    if (state.status === 'won') return;
    audio.unlock();
    if (!onConsumeBooster('shuffle', BOOSTER_COIN_COSTS.shuffle)) {
      audio.playLuggageBounce(0.3);
      pushToast(`Need ${BOOSTER_COIN_COSTS.shuffle}🪙`, '#ef2c56');
      return;
    }
    const next = applyShuffleBay(state);
    if (next) {
      audio.playMysteryReveal();
      lossRecordedRef.current = false;
      pushToast('Bay Shuffled!', '#8a4df5');
      setState(next);
    }
  };

  const handleVipMagnet = () => {
    if (state.status === 'won') return;
    audio.unlock();
    if (state.freeMagnetReady) {
      const next = applyVipMagnet(state, perks.trolleyBonusCoins, true);
      if (next) {
        audio.playCorrect(8, true);
        lossRecordedRef.current = false;
        pushToast('VIP Magnet Loaded!', '#ffbf21');
        setState(next);
      }
      return;
    }
    if (!onConsumeBooster('magnet', BOOSTER_COIN_COSTS.magnet)) {
      audio.playLuggageBounce(0.3);
      pushToast(`Need ${BOOSTER_COIN_COSTS.magnet}🪙`, '#ef2c56');
      return;
    }
    const next = applyVipMagnet(state, perks.trolleyBonusCoins, false);
    if (next) {
      audio.playCorrect(8, true);
      lossRecordedRef.current = false;
      pushToast('VIP Magnet Loaded!', '#ffbf21');
      setState(next);
    }
  };

  const handleRescueSlot = () => {
    if (state.rescueUsed) return;
    audio.unlock();
    if (!onSpendRescue(perks.rescueCost)) {
      audio.playLuggageBounce(0.3);
      pushToast(`Need ${perks.rescueCost}🪙`, '#ef2c56');
      return;
    }
    audio.playMissionClaim();
    lossRecordedRef.current = false;
    setState((prev) => applyRescueSlot(prev));
    pushToast('+1 Rescue Slot Opened!', '#20cba1');
  };

  const previewQueue = state.trolleyQueue.slice(0, perks.queuePreviewCount);
  const hiddenQueueCount = Math.max(0, state.trolleyQueue.length - previewQueue.length);
  const trayDanger = state.holdingTray.length >= state.maxTraySlots - 1;
  const progressPct = Math.round((state.trolleysCleared / Math.max(1, state.totalTrolleys)) * 100);

  return (
    <div
      className="puzzle-screen"
      style={{
        background: `linear-gradient(180deg, ${state.airport.theme.bgTop} 0%, ${state.airport.theme.bgBottom} 52%, #e9f2fc 100%)`,
      }}
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      {/* Top Header */}
      <div className="puzzle-topbar" dir="ltr">
        <div className="puzzle-top-left">
          <button
            id="btn-puzzle-home"
            className="icon-fab sm"
            onClick={() => {
              audio.playClick();
              onBackHome();
            }}
            aria-label={t.home}
          >
            <Home size={18} />
          </button>

          <div className="puzzle-level-pill">
            <CountryFlag flag={state.airport.flag} size={18} title={state.airport.country} />
            <div className="puzzle-level-text">
              <span className="puzzle-level-num">
                {state.isBoss && <Crown size={11} color="#f59e0b" fill="#ffbf21" />}
                {t.puzzleLevel} {levelNum}
              </span>
              <span className="puzzle-level-city">{state.airport.city}</span>
            </div>
            {save.puzzle.streak > 0 && (
              <span className="puzzle-streak-chip" title={t.streakLabel}>
                <Flame size={12} fill="#ff6b2b" color="#ff6b2b" />
                {save.puzzle.streak}
              </span>
            )}
          </div>
        </div>

        <div className="puzzle-top-right">
          <div className="puzzle-coin-pill">
            <Coins size={14} color="#e09a00" fill="#ffcf2e" />
            <span>{save.coins}</span>
          </div>

          <button
            id="btn-puzzle-terminal"
            className={`puzzle-terminal-pill ${terminalUpgradeReady ? 'ready-pulse' : ''}`}
            onClick={() => {
              audio.playClick();
              onOpenTerminal();
            }}
            aria-label={t.myTerminal}
          >
            <Building2 size={14} />
            <Star size={12} fill="#ffbf21" color="#e09a00" />
            <span>{save.puzzle.stars}</span>
            {terminalUpgradeReady && <span className="notif-dot" />}
          </button>

          <button
            id="btn-puzzle-restart"
            className="icon-fab sm"
            onClick={() => {
              audio.playClick();
              loadLevel(levelNum);
            }}
            aria-label={t.restart}
          >
            <RotateCcw size={16} />
          </button>

          <button
            id="btn-puzzle-settings"
            className="icon-fab sm"
            onClick={() => {
              audio.playClick();
              onOpenSettings();
            }}
            aria-label={t.settings}
          >
            <SlidersHorizontal size={16} />
          </button>
        </div>
      </div>

      {/* Progress & Queue Preview Strip */}
      <div className="puzzle-queue-bar" dir="ltr">
        <div className="puzzle-progress-wrap">
          <div className="puzzle-progress-track">
            <div className="puzzle-progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
          <span className="puzzle-progress-label">
            {state.trolleysCleared}/{state.totalTrolleys}
          </span>
        </div>

        <div className="puzzle-next-queue">
          <span className="puzzle-next-title">{t.nextUp}:</span>
          {previewQueue.length === 0 ? (
            <span className="puzzle-queue-done">LAST!</span>
          ) : (
            previewQueue.map((tr) => {
              const spec = JAM_COLORS[tr.color];
              return (
                <div
                  key={tr.uid}
                  className="puzzle-mini-trolley"
                  style={{ background: spec.fill, borderColor: '#1b1f3e', color: spec.text }}
                  title={`${tr.gateCode} ${tr.cityName}`}
                >
                  {save.settings.colorblindShapes ? (
                    <ShapeBadge shape={spec.shape} size={10} color={spec.text} />
                  ) : (
                    <span>{tr.gateCode}</span>
                  )}
                </div>
              );
            })
          )}
          {hiddenQueueCount > 0 && (
            <span className="puzzle-queue-more" title="Upgrade Control Tower to see more">
              +{hiddenQueueCount}
            </span>
          )}
        </div>
      </div>

      {/* Active Gate Trolleys (Top Loading Track) */}
      <div className="puzzle-trolley-lane" dir="ltr">
        {state.activeTrolleys.map((tr, slotIdx) => {
          const isFlashing = launchedSlots.includes(slotIdx);
          if (!tr) {
            return (
              <div key={slotIdx} className="puzzle-trolley empty-bay">
                <span className="puzzle-trolley-clear-label">GATE CLEAR ✓</span>
              </div>
            );
          }
          const spec = JAM_COLORS[tr.color];
          return (
            <div
              key={tr.uid}
              className={`puzzle-trolley ${isFlashing ? 'trolley-pop' : ''}`}
              style={{
                background: `linear-gradient(180deg, ${spec.light} 0%, ${spec.fill} 100%)`,
                boxShadow: `0 5px 0 ${spec.dark}, 0 8px 16px rgba(15,23,42,0.18)`,
              }}
            >
              <div className="puzzle-trolley-head" style={{ color: spec.text }}>
                <span className="puzzle-trolley-gate">
                  {save.settings.colorblindShapes && (
                    <ShapeBadge shape={spec.shape} size={11} color={spec.text} />
                  )}
                  <span>{tr.gateCode} · {tr.cityName}</span>
                </span>
                <span className="puzzle-trolley-count">{tr.bags.length}/3</span>
              </div>

              <div className="puzzle-trolley-slots">
                {[0, 1, 2].map((i) => {
                  const loaded = tr.bags[i];
                  return (
                    <div key={i} className={`puzzle-trolley-slot ${loaded ? 'filled' : ''}`}>
                      {loaded ? (
                        <img
                          src={`./sprites/${loaded.spriteId}.png`}
                          alt=""
                          className="puzzle-trolley-bag-img"
                          draggable={false}
                        />
                      ) : (
                        <span className="puzzle-slot-dot" />
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Cartoon trolley wheels */}
              <div className="puzzle-trolley-wheels" aria-hidden="true">
                <span className="trolley-wheel" />
                <span className="trolley-wheel" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Holding Tray (5 or 6 slots) */}
      <div className={`puzzle-tray-wrap ${trayDanger ? 'danger' : ''}`} dir="ltr">
        <div className="puzzle-tray-slots">
          {Array.from({ length: state.maxTraySlots }).map((_, idx) => {
            const bag = state.holdingTray[idx];
            if (!bag) {
              return <div key={idx} className="puzzle-tray-slot empty" />;
            }
            const spec = JAM_COLORS[bag.color];
            return (
              <div
                key={bag.id}
                className="puzzle-tray-slot filled"
                style={{
                  background: `linear-gradient(180deg, ${spec.light}, ${spec.fill})`,
                  boxShadow: `0 3px 0 ${spec.dark}`,
                }}
              >
                <img
                  src={`./sprites/${bag.spriteId}.png`}
                  alt=""
                  className="puzzle-tray-bag-img"
                  draggable={false}
                />
                {save.settings.colorblindShapes && (
                  <span className="puzzle-tray-shape" style={{ background: spec.dark }}>
                    <ShapeBadge shape={spec.shape} size={9} color="#fff" />
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Grid Terminal Bay */}
      <div className="puzzle-board-stage" dir="ltr">
        {/* Toast Popups */}
        <div className="puzzle-toast-layer" aria-live="polite">
          {toasts.map((toast) => (
            <div key={toast.id} className="puzzle-toast" style={{ background: toast.color }}>
              {toast.text}
            </div>
          ))}
        </div>

        <div className="puzzle-board-frame">
          {/* Open Top Exit Conveyor Strip */}
          <div className="puzzle-exit-strip">
            <span>▲ LOADING EXIT ▲</span>
          </div>

          <div
            className="puzzle-grid"
            style={{
              gridTemplateColumns: `repeat(${state.cols}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${state.rows}, minmax(0, 1fr))`,
            }}
          >
            {state.grid.map((row, r) =>
              row.map((cell, c) => {
                const k = cellKey(r, c);
                const isChecker = (r + c) % 2 === 0;
                const isTrail = trailKeys.has(k);

                if (cell.kind === 'empty') {
                  return (
                    <div
                      key={k}
                      className={`puzzle-cell empty ${isChecker ? 'a' : 'b'} ${isTrail ? 'trail-glow' : ''}`}
                    />
                  );
                }

                if (cell.kind === 'blocker') {
                  return (
                    <div key={k} className="puzzle-cell blocker">
                      <img
                        src={`./props/${cell.propId}.png`}
                        alt="Airport cart"
                        className="puzzle-blocker-img"
                        draggable={false}
                      />
                    </div>
                  );
                }

                const { bag } = cell;
                const isReachable = reachablePaths.has(k);
                const isTappable = isReachable && !bag.chained;
                const matchesActive = isTappable && !bag.mystery && activeTrolleyColors.has(bag.color);
                const isWiggling = wiggleKey === k;
                const spec = JAM_COLORS[bag.color];

                return (
                  <button
                    key={k}
                    type="button"
                    className={`puzzle-cell bag-cell ${isTappable ? 'free' : 'blocked'} ${matchesActive ? 'match-glow' : ''} ${isWiggling ? 'wiggle' : ''} ${bag.mystery ? 'mystery' : ''} ${bag.chained ? 'chained' : ''}`}
                    onClick={() => handleTapCell(r, c)}
                    style={
                      bag.mystery
                        ? undefined
                        : {
                            background: `linear-gradient(180deg, ${spec.light} 0%, ${spec.fill} 100%)`,
                            boxShadow: isTappable
                              ? `0 4px 0 ${spec.dark}, 0 6px 12px rgba(15,23,42,0.18)`
                              : `0 2px 0 ${spec.dark}`,
                          }
                    }
                    aria-label={bag.mystery ? 'Mystery suitcase' : `${spec.label} suitcase`}
                  >
                    {bag.mystery ? (
                      <span className="puzzle-mystery-q">?</span>
                    ) : (
                      <>
                        <img
                          src={`./sprites/${bag.spriteId}.png`}
                          alt=""
                          className="puzzle-bag-img"
                          draggable={false}
                        />
                        {save.settings.colorblindShapes && (
                          <span className="puzzle-bag-shape" style={{ background: spec.dark }}>
                            <ShapeBadge shape={spec.shape} size={8} color="#fff" />
                          </span>
                        )}
                      </>
                    )}

                    {bag.vip && !bag.mystery && (
                      <span className="puzzle-vip-tag" title="VIP +12 coins">
                        <Crown size={9} fill="#ffbf21" color="#78350f" />
                      </span>
                    )}

                    {bag.chained && (
                      <div className="puzzle-chain-overlay" aria-hidden="true">
                        <span className="puzzle-chain-band" />
                        <span className="puzzle-chain-lock">
                          <Lock size={11} strokeWidth={2.8} />
                        </span>
                      </div>
                    )}
                  </button>
                );
              }),
            )}
          </div>
        </div>

        {/* First-level friendly inline hint */}
        {levelNum === 1 && state.moves < 2 && (
          <p className="puzzle-hint-bar">{t.tapFreeBagsHint}</p>
        )}
      </div>

      {/* Bottom Booster Deck */}
      <div className="puzzle-booster-bar" dir="ltr">
        <button
          id="btn-booster-undo"
          className="puzzle-booster-btn undo"
          onClick={handleUndo}
          disabled={state.undoStack.length === 0 || state.status === 'won'}
        >
          <Undo2 size={18} strokeWidth={2.5} />
          <span className="booster-name">{t.undo}</span>
          <span className="booster-badge">
            {state.freeUndosLeft > 0
              ? `${t.freeLabel} ×${state.freeUndosLeft}`
              : save.puzzle.boosters.undo > 0
                ? `×${save.puzzle.boosters.undo}`
                : `${BOOSTER_COIN_COSTS.undo}🪙`}
          </span>
        </button>

        <button
          id="btn-booster-shuffle"
          className="puzzle-booster-btn shuffle"
          onClick={handleShuffle}
          disabled={state.status === 'won'}
        >
          <Shuffle size={18} strokeWidth={2.5} />
          <span className="booster-name">{t.shuffle}</span>
          <span className="booster-badge">
            {save.puzzle.boosters.shuffle > 0
              ? `×${save.puzzle.boosters.shuffle}`
              : `${BOOSTER_COIN_COSTS.shuffle}🪙`}
          </span>
        </button>

        <button
          id="btn-booster-magnet"
          className={`puzzle-booster-btn magnet ${state.freeMagnetReady ? 'free-ready' : ''}`}
          onClick={handleVipMagnet}
          disabled={state.status === 'won'}
        >
          <Magnet size={18} strokeWidth={2.5} />
          <span className="booster-name">{t.vipMagnet}</span>
          <span className="booster-badge">
            {state.freeMagnetReady
              ? t.freeLabel
              : save.puzzle.boosters.magnet > 0
                ? `×${save.puzzle.boosters.magnet}`
                : `${BOOSTER_COIN_COSTS.magnet}🪙`}
          </span>
        </button>
      </div>

      {/* Victory Modal */}
      {state.status === 'won' && winInfo && (
        <div className="modal-backdrop">
          <ConfettiCanvas active />
          <div className="modal-card puzzle-result-card" dir={isRtl ? 'rtl' : 'ltr'}>
            <div className="puzzle-win-badge">
              <Sparkles size={15} />
              <span>
                {t.puzzleLevel} {state.level} · {state.airport.city}
              </span>
            </div>

            <h2 className="puzzle-win-title">{t.bayCleared}</h2>

            <div className="puzzle-win-stars">
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  size={40}
                  className={winInfo.summary.starsEarned >= s ? 'star-pop' : ''}
                  style={{ animationDelay: `${(s - 1) * 120}ms` }}
                  fill={winInfo.summary.starsEarned >= s ? '#ffbf21' : '#e2d9ef'}
                  color={winInfo.summary.starsEarned >= s ? '#c98c04' : '#c6bdd6'}
                  strokeWidth={2}
                />
              ))}
            </div>

            <div className="puzzle-reward-grid">
              <div className="puzzle-reward-box">
                <span className="reward-val">+{winInfo.summary.starsEarned} ★</span>
                <span className="reward-lbl">{t.myTerminal}</span>
              </div>
              <div className="puzzle-reward-box">
                <span className="reward-val">+{winInfo.summary.coinsEarned} 🪙</span>
                <span className="reward-lbl">{t.coins}</span>
              </div>
              <div className="puzzle-reward-box">
                <span className="reward-val">+{winInfo.summary.xpEarned}</span>
                <span className="reward-lbl">{t.xpLabel}</span>
              </div>
            </div>

            <div className="puzzle-win-bonuses">
              <span className="bonus-pill fire">
                <Flame size={13} fill="#ff6b2b" color="#ff6b2b" />
                {t.streakLabel} ×{winInfo.newStreak}
                {winInfo.summary.streakBonusCoins > 0 && ` (+${winInfo.summary.streakBonusCoins}🪙)`}
              </span>
              {winInfo.boosterGift && (
                <span className="bonus-pill gift">
                  🎁 +1 {winInfo.boosterGift.toUpperCase()}
                </span>
              )}
              {winInfo.rankedUpTo && (
                <span className="bonus-pill rank">
                  🏆 {t.rankedUp} {winInfo.rankedUpTo}
                </span>
              )}
            </div>

            <div className="puzzle-result-actions">
              <button
                id="btn-puzzle-next"
                className="toy-btn toy-btn-primary"
                onClick={() => {
                  audio.playClick();
                  loadLevel(levelNum + 1);
                }}
              >
                <span>
                  {t.nextLevel} {levelNum + 1}
                </span>
                <ArrowRight size={19} />
              </button>

              <button
                id="btn-win-open-terminal"
                className={`toy-btn ${terminalUpgradeReady ? 'toy-btn-terminal-glow' : 'toy-btn-soft'}`}
                onClick={() => {
                  audio.playClick();
                  onOpenTerminal();
                }}
              >
                <Building2 size={18} />
                <span>
                  {t.upgradeTerminal} ({save.puzzle.stars}★)
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Terminal Jam (Loss / Rescue) Modal */}
      {state.status === 'jammed' && (
        <div className="modal-backdrop">
          <div className="modal-card puzzle-result-card jam-card" dir={isRtl ? 'rtl' : 'ltr'}>
            <div className="puzzle-jam-icon">🧳</div>
            <h2 className="puzzle-win-title">{t.terminalJam}</h2>
            <p className="puzzle-jam-copy">{t.terminalJamCopy}</p>

            <div className="puzzle-result-actions">
              {!state.rescueUsed && (
                <button
                  id="btn-puzzle-rescue"
                  className="toy-btn toy-btn-primary"
                  onClick={handleRescueSlot}
                >
                  <Plus size={19} strokeWidth={3} />
                  <span>
                    {t.rescueSlot} ({perks.rescueCost}🪙)
                  </span>
                </button>
              )}

              <button
                id="btn-puzzle-jam-magnet"
                className="toy-btn toy-btn-amber"
                onClick={handleVipMagnet}
              >
                <Magnet size={18} />
                <span>
                  {t.vipMagnet} (
                  {state.freeMagnetReady
                    ? t.freeLabel
                    : save.puzzle.boosters.magnet > 0
                      ? `×${save.puzzle.boosters.magnet}`
                      : `${BOOSTER_COIN_COSTS.magnet}🪙`}
                  )
                </span>
              </button>

              <button
                id="btn-puzzle-jam-retry"
                className="toy-btn toy-btn-soft"
                onClick={() => {
                  audio.playClick();
                  loadLevel(levelNum);
                }}
              >
                <RotateCcw size={17} />
                <span>{t.tryAgain}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
