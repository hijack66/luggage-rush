import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BaggageJamScreen } from './components/BaggageJamScreen';
import { BriefingModal } from './components/BriefingModal';
import { GameplayHUD } from './components/GameplayHUD';
import { GlobeScreen } from './components/GlobeScreen';
import { MissionsModal } from './components/MissionsModal';
import { PauseModal } from './components/PauseModal';
import { ResultModal } from './components/ResultModal';
import { SettingsModal } from './components/SettingsModal';
import { ShopModal } from './components/ShopModal';
import { StartScreen } from './components/StartScreen';
import { StudioIntro } from './components/StudioIntro';
import { TerminalBuilderScreen } from './components/TerminalBuilderScreen';
import { TornPassGameOver } from './components/TornPassGameOver';
import { TrolleyTransition } from './components/TrolleyTransition';
import { AIRPORTS, ENDLESS_STAGE } from './game/airports';
import { audio } from './game/audio';
import { GameScene } from './game/GameScene';
import { getLanguageMeta, getTranslations, type LanguageCode } from './game/i18n';
import type { PuzzleWinSummary } from './game/puzzle/puzzleEngine';
import { hasAffordableTerminalUpgrade } from './game/puzzle/terminalData';
import { getSkinById } from './game/skins';
import {
  claimMissionReward,
  consumePuzzleBooster,
  createInitialSave,
  loadSave,
  persistSave,
  recordPuzzleLoss,
  recordPuzzleWin,
  recordStageResult,
  spendCoinsForRescue,
  upgradeTerminalZone,
} from './game/storage';
import type {
  GameplayPhase,
  GameScreen,
  HudSnapshot,
  PuzzleZoneId,
  SaveData,
  Settings,
  StageResult,
} from './game/types';

const EMPTY_HUD: HudSnapshot = {
  score: 0,
  chain: 0,
  bestChain: 0,
  passesLeft: 3,
  rippingPassIndex: null,
  sortedCorrect: 0,
  processed: 0,
  totalBags: 12,
  progress: 0,
  feverActive: false,
  finalRushActive: false,
  slowMoCharge: 0,
  slowMoActive: false,
  slowMoLeft: 0,
  twistActive: 'none',
  twistLabel: null,
  isEndless: false,
  isBoss: false,
  coinsEarnedSoFar: 0,
  hasContrabandOnBelt: false,
  bannerText: null,
  bannerTone: 'normal',
  tags: [],
  beltSigns: [],
  popups: [],
  beltCount: 2,
};

function requestAutoFullscreen(): void {
  try {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    }
  } catch {
    /* iOS Safari standalone manages fullscreen automatically */
  }
}

export function App() {
  const [screen, setScreen] = useState<GameScreen>('intro');
  const [phase, setPhase] = useState<GameplayPhase>('briefing');
  const [save, setSave] = useState<SaveData>(() => loadSave());
  const [selectedStage, setSelectedStage] = useState<number>(() => loadSave().unlockedStage);
  const [activeEndless, setActiveEndless] = useState(false);
  const [hud, setHud] = useState<HudSnapshot>(EMPTY_HUD);
  const [result, setResult] = useState<StageResult | null>(null);
  const [pendingLoseResult, setPendingLoseResult] = useState<StageResult | null>(null);
  const [tearingGameOver, setTearingGameOver] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [missionsOpen, setMissionsOpen] = useState(false);
  const [transitionActive, setTransitionActive] = useState(false);
  const [transitionLabel, setTransitionLabel] = useState<string>('');
  const [terminalReturnTo, setTerminalReturnTo] = useState<'start' | 'puzzle'>('start');

  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const gameSceneRef = useRef<GameScene | null>(null);
  const selectedStageRef = useRef(selectedStage);
  selectedStageRef.current = selectedStage;
  const activeEndlessRef = useRef(activeEndless);
  activeEndlessRef.current = activeEndless;
  const saveRef = useRef(save);
  saveRef.current = save;

  const airport = AIRPORTS[Math.max(0, selectedStage - 1)];
  const activeAirport = activeEndless ? ENDLESS_STAGE : airport;
  const t = useMemo(() => getTranslations(save.language), [save.language]);
  const langMeta = useMemo(() => getLanguageMeta(save.language), [save.language]);
  const isRtl = langMeta.dir === 'rtl';
  const hasClaimableMission = useMemo(
    () => save.missions.some((m) => !m.claimed && m.progress >= m.target),
    [save.missions],
  );
  const terminalUpgradeReady = useMemo(
    () =>
      hasAffordableTerminalUpgrade(
        save.puzzle.terminalZones,
        save.puzzle.stars,
        save.coins,
      ),
    [save.puzzle.terminalZones, save.puzzle.stars, save.coins],
  );

  useEffect(() => {
    audio.configure(save.settings.sfxEnabled, save.settings.musicEnabled);
  }, [save.settings.sfxEnabled, save.settings.musicEnabled]);

  useEffect(() => {
    audio.setLanguage(save.language);
    document.documentElement.lang = save.language;
  }, [save.language]);

  const runWithCascade = useCallback((label: string, fn: () => void, chime = false) => {
    audio.unlock();
    audio.playLuggageBounce(0.72);
    if (chime) audio.playAirportChime(0, 0.24);
    setTransitionLabel(label);
    setTransitionActive(true);
    window.setTimeout(() => fn(), 620);
    window.setTimeout(() => setTransitionActive(false), 1320);
  }, []);

  // Mount Three.js conveyor engine ONLY during gameplay
  useEffect(() => {
    if (screen !== 'playing' || !canvasMountRef.current) return;
    const ap = activeEndlessRef.current
      ? ENDLESS_STAGE
      : AIRPORTS[Math.max(0, selectedStageRef.current - 1)];
    const gs = new GameScene(canvasMountRef.current, {
      onHudUpdate: (snap) => setHud(snap),
      onStageComplete: (res) => {
        const isEnd = activeEndlessRef.current;
        const curStageNum = selectedStageRef.current;
        const curAp = isEnd ? ENDLESS_STAGE : AIRPORTS[Math.max(0, curStageNum - 1)];
        const updated = recordStageResult(saveRef.current, curAp.id, curStageNum, res);
        saveRef.current = updated.save;
        setSave(updated.save);
        audio.setBeltRunning(false);
        const fullResult: StageResult = {
          ...res,
          newUnlock: updated.newUnlock,
          newRecord: updated.newRecord,
          rankedUpTo: updated.rankedUpTo,
        };

        if (!res.won) {
          // Strict order: (1) Personalized boarding pass rips along perforation with delayed PA,
          // THEN (2) falling-luggage cascade piles up, THEN (3) ResultModal options!
          setPendingLoseResult(fullResult);
          setTearingGameOver(true);
        } else {
          setResult(fullResult);
          setPhase('won');
        }
      },
    });
    gameSceneRef.current = gs;
    gs.setSettings(saveRef.current.settings.reduceMotion, saveRef.current.equippedSkin);
    gs.configureStage(ap, 'gameplay');
    return () => {
      audio.setBeltRunning(false);
      gs.dispose();
      gameSceneRef.current = null;
    };
  }, [screen]);

  const handleTearComplete = useCallback(() => {
    setTearingGameOver(false);
    const res = pendingLoseResult;
    const curLang = saveRef.current.language;
    runWithCascade(getTranslations(curLang).flightMissed, () => {
      if (res) setResult(res);
      setPendingLoseResult(null);
      setPhase('lost');
    });
  }, [pendingLoseResult, runWithCascade]);

  useEffect(() => {
    gameSceneRef.current?.setSettings(save.settings.reduceMotion, save.equippedSkin);
  }, [save.settings.reduceMotion, save.equippedSkin]);

  useEffect(() => {
    const color =
      screen === 'intro'
        ? '#000000'
        : screen === 'playing'
          ? activeAirport.theme.bgTop
          : screen === 'start'
            ? '#24cfa6'
            : screen === 'puzzle'
              ? '#e9f2fc'
              : screen === 'terminal'
                ? '#eef5fc'
                : '#71c8ee';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', screen === 'start' ? '#4cc4ff' : color);
    document.documentElement.style.backgroundColor = color;
    document.body.style.backgroundColor = color;
  }, [screen, activeAirport.theme.bgTop]);

  const handleIntroDone = useCallback(() => {
    setScreen('start');
  }, []);

  const handleSavePlayerName = useCallback((name: string) => {
    const clean = name.slice(0, 22);
    setSave((prev) => {
      const next = { ...prev, playerName: clean };
      persistSave(next);
      return next;
    });
  }, []);

  const handleChangeLanguage = useCallback((lang: LanguageCode) => {
    audio.unlock();
    audio.playClick();
    setSave((prev) => {
      const next = { ...prev, language: lang };
      persistSave(next);
      return next;
    });
  }, []);

  const enterAirport = useCallback(
    (stageNum: number) => {
      requestAutoFullscreen();
      const clamped = Math.max(1, Math.min(AIRPORTS.length, stageNum));
      const ap = AIRPORTS[clamped - 1];
      setActiveEndless(false);
      activeEndlessRef.current = false;
      setSelectedStage(clamped);
      selectedStageRef.current = clamped;
      setResult(null);
      setPendingLoseResult(null);
      setTearingGameOver(false);
      setPhase('briefing');
      audio.setBeltRunning(false);
      runWithCascade(`${getTranslations(saveRef.current.language).preparingTerminal} · ${ap.city}`, () => {
        setScreen('playing');
        gameSceneRef.current?.configureStage(ap, 'gameplay');
      });
    },
    [runWithCascade],
  );

  const enterEndless = useCallback(() => {
    if (saveRef.current.unlockedStage < 2) return;
    requestAutoFullscreen();
    setActiveEndless(true);
    activeEndlessRef.current = true;
    setResult(null);
    setPendingLoseResult(null);
    setTearingGameOver(false);
    setPhase('briefing');
    audio.setBeltRunning(false);
    runWithCascade(
      `${getTranslations(saveRef.current.language).preparingTerminal} · ${getTranslations(saveRef.current.language).endlessRush}`,
      () => {
        setScreen('playing');
        gameSceneRef.current?.configureStage(ENDLESS_STAGE, 'gameplay');
      },
    );
  }, [runWithCascade]);

  const openGlobe = useCallback(() => {
    audio.setBeltRunning(false);
    setTearingGameOver(false);
    setPendingLoseResult(null);
    setActiveEndless(false);
    activeEndlessRef.current = false;
    runWithCascade(getTranslations(saveRef.current.language).returningMap, () => {
      setScreen('globe');
      setPhase('briefing');
      setResult(null);
      audio.setMusicMode('ambient');
    });
  }, [runWithCascade]);

  const handleStartBelt = () => {
    audio.unlock();
    requestAutoFullscreen();
    audio.playClick();
    setPhase('active');
    gameSceneRef.current?.startStage();
  };

  const handlePause = () => {
    audio.playClick();
    setPhase('paused');
    gameSceneRef.current?.pause();
  };

  const handleResume = () => {
    audio.playClick();
    setPhase('active');
    gameSceneRef.current?.resume();
  };

  const handleRestart = () => {
    audio.unlock();
    requestAutoFullscreen();
    audio.playClick();
    setTearingGameOver(false);
    setPendingLoseResult(null);
    setResult(null);
    setPhase('active');
    gameSceneRef.current?.restartStage();
  };

  const handleSettingsChange = (next: Settings) => {
    audio.unlock();
    audio.playClick();
    setSave((prev) => {
      const updated = { ...prev, settings: next };
      persistSave(updated);
      return updated;
    });
  };

  const handleClaimMission = (missionId: string) => {
    audio.unlock();
    const next = claimMissionReward(saveRef.current, missionId);
    if (next !== saveRef.current) {
      audio.playMissionClaim();
      saveRef.current = next;
      setSave(next);
    }
  };

  const handleBuyOrEquipSkin = (skinId: string) => {
    audio.unlock();
    const skin = getSkinById(skinId);
    setSave((prev) => {
      if (prev.unlockedSkins.includes(skinId)) {
        audio.playClick();
        const next = { ...prev, equippedSkin: skinId };
        persistSave(next);
        return next;
      }
      if (prev.coins < skin.cost) return prev;
      audio.playWin();
      const next = {
        ...prev,
        coins: prev.coins - skin.cost,
        unlockedSkins: [...prev.unlockedSkins, skinId],
        equippedSkin: skinId,
      };
      persistSave(next);
      return next;
    });
  };

  const handleResetProgress = () => {
    audio.playPaperRip();
    const fresh = createInitialSave();
    fresh.settings = { ...save.settings };
    fresh.playerName = save.playerName;
    fresh.language = save.language;
    persistSave(fresh);
    saveRef.current = fresh;
    setSave(fresh);
    setSelectedStage(1);
    setActiveEndless(false);
    activeEndlessRef.current = false;
  };

  const openPuzzleMode = useCallback(() => {
    requestAutoFullscreen();
    runWithCascade(
      getTranslations(saveRef.current.language).openingPuzzle,
      () => {
        setScreen('puzzle');
        audio.setMusicMode('ambient');
      },
      true,
    );
  }, [runWithCascade]);

  const openTerminalScreen = useCallback(
    (returnTo: 'start' | 'puzzle') => {
      setTerminalReturnTo(returnTo);
      requestAutoFullscreen();
      runWithCascade(getTranslations(saveRef.current.language).openingTerminal, () => {
        setScreen('terminal');
        audio.setMusicMode('ambient');
      });
    },
    [runWithCascade],
  );

  const handlePuzzleWin = useCallback(
    (level: number, summary: PuzzleWinSummary, isBoss: boolean) => {
      const outcome = recordPuzzleWin(saveRef.current, {
        level,
        starsEarned: summary.starsEarned,
        coinsEarned: summary.coinsEarned,
        xpEarned: summary.xpEarned,
        isBoss,
      });
      saveRef.current = outcome.save;
      setSave(outcome.save);
      return {
        rankedUpTo: outcome.rankedUpTo,
        newStreak: outcome.newStreak,
        boosterGift: outcome.boosterGift,
      };
    },
    [],
  );

  const handlePuzzleLoss = useCallback(() => {
    const next = recordPuzzleLoss(saveRef.current);
    saveRef.current = next;
    setSave(next);
  }, []);

  const handleConsumePuzzleBooster = useCallback(
    (kind: 'undo' | 'shuffle' | 'magnet', coinCost: number) => {
      const res = consumePuzzleBooster(saveRef.current, kind, coinCost);
      if (!res.ok) return false;
      saveRef.current = res.save;
      setSave(res.save);
      return true;
    },
    [],
  );

  const handleSpendPuzzleRescue = useCallback((coinCost: number) => {
    const res = spendCoinsForRescue(saveRef.current, coinCost);
    if (!res.ok) return false;
    saveRef.current = res.save;
    setSave(res.save);
    return true;
  }, []);

  const handleUpgradeTerminalZone = useCallback((zoneId: PuzzleZoneId) => {
    const res = upgradeTerminalZone(saveRef.current, zoneId);
    if (res.upgradedTo === null) return null;
    saveRef.current = res.save;
    setSave(res.save);
    return res.upgradedTo;
  }, []);

  return (
    <div className="app-shell">
      {screen === 'intro' && <StudioIntro onDone={handleIntroDone} />}

      {screen === 'start' && (
        <StartScreen
          playerName={save.playerName}
          puzzleLevel={save.puzzle.currentLevel}
          puzzleStars={save.puzzle.stars}
          puzzleStreak={save.puzzle.streak}
          terminalUpgradeReady={terminalUpgradeReady}
          t={t}
          isRtl={isRtl}
          onSaveName={handleSavePlayerName}
          onOpenSettings={() => {
            audio.unlock();
            audio.playClick();
            setSettingsOpen(true);
          }}
          onStart={() => {
            requestAutoFullscreen();
            runWithCascade(
              t.openingMap,
              () => {
                setScreen('globe');
                audio.setMusicMode('ambient');
              },
              true,
            );
          }}
          onStartPuzzle={openPuzzleMode}
          onOpenTerminal={() => openTerminalScreen('start')}
        />
      )}

      {screen === 'globe' && (
        <GlobeScreen
          selectedStage={selectedStage}
          unlockedStage={save.unlockedStage}
          coins={save.coins}
          endlessBestScore={save.endlessBestScore}
          hasClaimableMission={hasClaimableMission}
          equippedSkin={save.equippedSkin}
          stageRecords={save.stages}
          t={t}
          isRtl={isRtl}
          onSelectStage={setSelectedStage}
          onOpenAirport={enterAirport}
          onQuickStart={() => enterAirport(save.unlockedStage)}
          onStartEndless={enterEndless}
          onOpenPuzzle={openPuzzleMode}
          onOpenMissions={() => {
            audio.unlock();
            audio.playClick();
            setMissionsOpen(true);
          }}
          onOpenShop={() => {
            audio.unlock();
            audio.playClick();
            setShopOpen(true);
          }}
          onOpenSettings={() => {
            audio.unlock();
            audio.playClick();
            setSettingsOpen(true);
          }}
        />
      )}

      {screen === 'puzzle' && (
        <BaggageJamScreen
          save={save}
          t={t}
          isRtl={isRtl}
          onRecordWin={handlePuzzleWin}
          onRecordLoss={handlePuzzleLoss}
          onConsumeBooster={handleConsumePuzzleBooster}
          onSpendRescue={handleSpendPuzzleRescue}
          onOpenTerminal={() => openTerminalScreen('puzzle')}
          onOpenSettings={() => {
            audio.unlock();
            audio.playClick();
            setSettingsOpen(true);
          }}
          onBackHome={() => {
            runWithCascade(t.home, () => setScreen('start'));
          }}
        />
      )}

      {screen === 'terminal' && (
        <TerminalBuilderScreen
          save={save}
          t={t}
          isRtl={isRtl}
          onUpgradeZone={handleUpgradeTerminalZone}
          onPlayPuzzle={openPuzzleMode}
          onBack={() => {
            runWithCascade(
              terminalReturnTo === 'puzzle' ? t.openingPuzzle : t.home,
              () => setScreen(terminalReturnTo),
            );
          }}
        />
      )}

      {screen === 'playing' && (
        <>
          <div ref={canvasMountRef} className="scene-layer" />

          <GameplayHUD
            hud={hud}
            airport={activeAirport}
            t={t}
            colorblindShapes={save.settings.colorblindShapes}
            isInteractive={phase === 'active' && !tearingGameOver}
            onPause={handlePause}
            onBeltTap={(beltId) => {
              audio.unlock();
              gameSceneRef.current?.sortActiveToBelt(beltId);
            }}
            onRejectContraband={() => {
              audio.unlock();
              gameSceneRef.current?.rejectActiveContraband();
            }}
            onActivateSlowMo={() => {
              audio.unlock();
              gameSceneRef.current?.activateSlowMo();
            }}
          />

          {phase === 'briefing' && (
            <BriefingModal
              airport={activeAirport}
              playerName={save.playerName}
              t={t}
              isRtl={isRtl}
              colorblindShapes={save.settings.colorblindShapes}
              onStart={handleStartBelt}
              onBack={openGlobe}
            />
          )}

          {phase === 'paused' && !settingsOpen && (
            <PauseModal
              airport={activeAirport}
              t={t}
              isRtl={isRtl}
              onResume={handleResume}
              onRestart={handleRestart}
              onSettings={() => {
                audio.playClick();
                setSettingsOpen(true);
              }}
              onMap={openGlobe}
              onHome={openGlobe}
            />
          )}

          {tearingGameOver && (
            <TornPassGameOver
              airport={activeAirport}
              playerName={save.playerName}
              t={t}
              isRtl={isRtl}
              onTearComplete={handleTearComplete}
            />
          )}

          {(phase === 'won' || phase === 'lost') && result && !tearingGameOver && (
            <ResultModal
              airport={activeAirport}
              result={result}
              t={t}
              isRtl={isRtl}
              onRetry={handleRestart}
              onNext={() => enterAirport(activeAirport.stage + 1)}
              onHome={openGlobe}
              onMap={openGlobe}
            />
          )}
        </>
      )}

      {missionsOpen && (
        <MissionsModal
          xp={save.xp}
          missions={save.missions}
          stageRecords={save.stages}
          t={t}
          isRtl={isRtl}
          onClaimMission={handleClaimMission}
          onClose={() => {
            audio.playClick();
            setMissionsOpen(false);
          }}
        />
      )}

      {shopOpen && (
        <ShopModal
          coins={save.coins}
          unlockedSkins={save.unlockedSkins}
          equippedSkin={save.equippedSkin}
          onBuyOrEquip={handleBuyOrEquipSkin}
          onClose={() => {
            audio.playClick();
            setShopOpen(false);
          }}
        />
      )}

      {settingsOpen && (
        <SettingsModal
          settings={save.settings}
          playerName={save.playerName}
          language={save.language}
          t={t}
          isRtl={isRtl}
          onChangeName={handleSavePlayerName}
          onChangeLanguage={handleChangeLanguage}
          onChange={handleSettingsChange}
          onResetProgress={handleResetProgress}
          onClose={() => {
            audio.playClick();
            setSettingsOpen(false);
          }}
        />
      )}

      <TrolleyTransition active={transitionActive} label={transitionLabel} />
    </div>
  );
}

export default App;
