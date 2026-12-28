import { useCallback, useEffect, useRef, useState } from 'react';
import { BriefingModal } from './components/BriefingModal';
import { GameplayHUD } from './components/GameplayHUD';
import { GlobeScreen } from './components/GlobeScreen';
import { PauseModal } from './components/PauseModal';
import { ResultModal } from './components/ResultModal';
import { SettingsModal } from './components/SettingsModal';
import { ShopModal } from './components/ShopModal';
import { StartScreen } from './components/StartScreen';
import { StudioIntro } from './components/StudioIntro';
import { TornPassGameOver } from './components/TornPassGameOver';
import { TrolleyTransition } from './components/TrolleyTransition';
import { AIRPORTS } from './game/airports';
import { audio } from './game/audio';
import { GameScene } from './game/GameScene';
import { getSkinById } from './game/skins';
import { createInitialSave, loadSave, persistSave, recordStageResult } from './game/storage';
import type {
  GameplayPhase,
  GameScreen,
  HudSnapshot,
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
  coinsEarnedSoFar: 0,
  hasContrabandOnBelt: false,
  bannerText: null,
  bannerTone: 'normal',
  tags: [],
  beltSigns: [],
  popups: [],
  beltCount: 2,
};

export function App() {
  const [screen, setScreen] = useState<GameScreen>('intro');
  const [phase, setPhase] = useState<GameplayPhase>('briefing');
  const [save, setSave] = useState<SaveData>(() => loadSave());
  const [selectedStage, setSelectedStage] = useState<number>(() => loadSave().unlockedStage);
  const [hud, setHud] = useState<HudSnapshot>(EMPTY_HUD);
  const [result, setResult] = useState<StageResult | null>(null);
  const [pendingLoseResult, setPendingLoseResult] = useState<StageResult | null>(null);
  const [tearingGameOver, setTearingGameOver] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [transitionActive, setTransitionActive] = useState(false);
  const [transitionLabel, setTransitionLabel] = useState<string>('');
  const [isFullscreen, setIsFullscreen] = useState(false);

  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const gameSceneRef = useRef<GameScene | null>(null);
  const selectedStageRef = useRef(selectedStage);
  selectedStageRef.current = selectedStage;
  const saveRef = useRef(save);
  saveRef.current = save;

  const airport = AIRPORTS[Math.max(0, selectedStage - 1)];

  useEffect(() => {
    audio.configure(save.settings.sfxEnabled, save.settings.musicEnabled);
  }, [save.settings.sfxEnabled, save.settings.musicEnabled]);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const toggleFullscreen = useCallback(() => {
    audio.unlock();
    audio.playClick();
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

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
    const ap = AIRPORTS[Math.max(0, selectedStageRef.current - 1)];
    const gs = new GameScene(canvasMountRef.current, {
      onHudUpdate: (snap) => setHud(snap),
      onStageComplete: (res) => {
        const curStageNum = selectedStageRef.current;
        const curAp = AIRPORTS[Math.max(0, curStageNum - 1)];
        let unlockedNow = false;
        let isRecord = false;
        setSave((prev) => {
          const updated = recordStageResult(prev, curAp.id, curStageNum, res);
          unlockedNow = updated.newUnlock;
          isRecord = updated.newRecord;
          return updated.save;
        });
        audio.setBeltRunning(false);
        const fullResult: StageResult = { ...res, newUnlock: unlockedNow, newRecord: isRecord };

        if (!res.won) {
          // Strict sequence: (1) Personalized boarding pass rips in half FIRST,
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
    runWithCascade('Flight missed!', () => {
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
      screen === 'intro' ? '#000000' : screen === 'playing' ? airport.theme.bgTop : '#4cc4ff';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', color);
    document.documentElement.style.backgroundColor = color;
    document.body.style.backgroundColor = color;
  }, [screen, airport.theme.bgTop]);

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

  const enterAirport = useCallback(
    (stageNum: number) => {
      const clamped = Math.max(1, Math.min(AIRPORTS.length, stageNum));
      const ap = AIRPORTS[clamped - 1];
      setSelectedStage(clamped);
      selectedStageRef.current = clamped;
      setResult(null);
      setPendingLoseResult(null);
      setTearingGameOver(false);
      setPhase('briefing');
      audio.setBeltRunning(false);
      runWithCascade(`Boarding ${ap.city}...`, () => {
        setScreen('playing');
        gameSceneRef.current?.configureStage(ap, 'gameplay');
      });
    },
    [runWithCascade],
  );

  const openGlobe = useCallback(() => {
    audio.setBeltRunning(false);
    setTearingGameOver(false);
    setPendingLoseResult(null);
    runWithCascade('Returning to airport map...', () => {
      setScreen('globe');
      setPhase('briefing');
      setResult(null);
      audio.setMusicMode('ambient');
    });
  }, [runWithCascade]);

  const handleStartBelt = () => {
    audio.unlock();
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
    persistSave(fresh);
    setSave(fresh);
    setSelectedStage(1);
  };

  return (
    <div className="app-shell">
      {screen === 'intro' && <StudioIntro onDone={handleIntroDone} />}

      {screen === 'start' && (
        <StartScreen
          playerName={save.playerName}
          isFullscreen={isFullscreen}
          onSaveName={handleSavePlayerName}
          onToggleFullscreen={toggleFullscreen}
          onOpenSettings={() => {
            audio.unlock();
            audio.playClick();
            setSettingsOpen(true);
          }}
          onStart={() => {
            runWithCascade(
              'Let the rush begin!',
              () => {
                setScreen('globe');
                audio.setMusicMode('ambient');
              },
              true,
            );
          }}
        />
      )}

      {screen === 'globe' && (
        <GlobeScreen
          selectedStage={selectedStage}
          unlockedStage={save.unlockedStage}
          coins={save.coins}
          equippedSkin={save.equippedSkin}
          stageRecords={save.stages}
          isFullscreen={isFullscreen}
          onToggleFullscreen={toggleFullscreen}
          onSelectStage={setSelectedStage}
          onFly={enterAirport}
          onQuickStart={() => enterAirport(save.unlockedStage)}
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

      {screen === 'playing' && (
        <>
          <div ref={canvasMountRef} className="scene-layer" />

          <GameplayHUD
            hud={hud}
            airport={airport}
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
          />

          {phase === 'briefing' && (
            <BriefingModal
              airport={airport}
              playerName={save.playerName}
              colorblindShapes={save.settings.colorblindShapes}
              onStart={handleStartBelt}
              onBack={openGlobe}
            />
          )}

          {phase === 'paused' && !settingsOpen && (
            <PauseModal
              airport={airport}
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
              airport={airport}
              playerName={save.playerName}
              onTearComplete={handleTearComplete}
            />
          )}

          {(phase === 'won' || phase === 'lost') && result && !tearingGameOver && (
            <ResultModal
              airport={airport}
              result={result}
              onRetry={handleRestart}
              onNext={() => enterAirport(airport.stage + 1)}
              onHome={openGlobe}
              onMap={openGlobe}
            />
          )}
        </>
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
          onChangeName={handleSavePlayerName}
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
