import { useCallback, useEffect, useRef, useState } from 'react';
import { BriefingModal } from './components/BriefingModal';
import { GameplayHUD } from './components/GameplayHUD';
import { GlobeScreen } from './components/GlobeScreen';
import { PauseModal } from './components/PauseModal';
import { ResultModal } from './components/ResultModal';
import { SettingsModal } from './components/SettingsModal';
import { StripeWipe } from './components/StripeWipe';
import { StudioIntro } from './components/StudioIntro';
import { AIRPORTS } from './game/airports';
import { audio } from './game/audio';
import { GameScene } from './game/GameScene';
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
  hasContrabandOnBelt: false,
  bannerText: null,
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
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [wipeActive, setWipeActive] = useState(false);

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

  // Mount the Three.js conveyor engine ONLY during gameplay (saves GPU, avoids duplicate WebGL contexts!)
  useEffect(() => {
    if (screen !== 'playing' || !canvasMountRef.current) return;
    const ap = AIRPORTS[Math.max(0, selectedStageRef.current - 1)];
    const gs = new GameScene(canvasMountRef.current, {
      onHudUpdate: (snap) => setHud(snap),
      onStageComplete: (res) => {
        const curStageNum = selectedStageRef.current;
        const curAp = AIRPORTS[Math.max(0, curStageNum - 1)];
        let unlockedNow = false;
        setSave((prev) => {
          const updated = recordStageResult(prev, curAp.id, curStageNum, res);
          unlockedNow = updated.newUnlock;
          return updated.save;
        });
        setResult({ ...res, newUnlock: unlockedNow });
        setPhase(res.won ? 'won' : 'lost');
      },
    });
    gameSceneRef.current = gs;
    gs.setSettings(saveRef.current.settings.difficulty, saveRef.current.settings.reduceMotion);
    gs.configureStage(ap, 'gameplay');
    return () => {
      gs.dispose();
      gameSceneRef.current = null;
    };
  }, [screen]);

  // Push difficulty/motion updates into active engine
  useEffect(() => {
    gameSceneRef.current?.setSettings(save.settings.difficulty, save.settings.reduceMotion);
  }, [save.settings.difficulty, save.settings.reduceMotion]);

  const handleIntroDone = useCallback(() => {
    setScreen('globe');
  }, []);

  const runWithWipe = useCallback((fn: () => void) => {
    audio.unlock();
    audio.playWhoosh();
    setWipeActive(true);
    window.setTimeout(() => fn(), 300);
    window.setTimeout(() => setWipeActive(false), 820);
  }, []);

  const enterAirport = useCallback(
    (stageNum: number) => {
      const clamped = Math.max(1, Math.min(AIRPORTS.length, stageNum));
      const ap = AIRPORTS[clamped - 1];
      setSelectedStage(clamped);
      selectedStageRef.current = clamped;
      setResult(null);
      setPhase('briefing');
      runWithWipe(() => {
        setScreen('playing');
        gameSceneRef.current?.configureStage(ap, 'gameplay');
      });
    },
    [runWithWipe],
  );

  const openGlobe = useCallback(() => {
    runWithWipe(() => {
      setScreen('globe');
      setPhase('briefing');
      setResult(null);
      audio.setMusicMode('ambient');
    });
  }, [runWithWipe]);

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

  const handleResetProgress = () => {
    audio.playPaperRip();
    const fresh = createInitialSave();
    fresh.settings = { ...save.settings };
    persistSave(fresh);
    setSave(fresh);
    setSelectedStage(1);
  };

  return (
    <div className="app-shell">
      {/* NMB Studios — Never Met Before Intro */}
      {screen === 'intro' && <StudioIntro onDone={handleIntroDone} />}

      {/* First Screen: Interactive 3D Luggage & Backpack World Globe */}
      {screen === 'globe' && (
        <GlobeScreen
          selectedStage={selectedStage}
          unlockedStage={save.unlockedStage}
          stageRecords={save.stages}
          onSelectStage={setSelectedStage}
          onFly={enterAirport}
          onQuickStart={() => enterAirport(save.unlockedStage)}
          onOpenSettings={() => {
            audio.unlock();
            audio.playClick();
            setSettingsOpen(true);
          }}
        />
      )}

      {/* Active Gameplay Scene, HUD & Modals */}
      {screen === 'playing' && (
        <>
          <div ref={canvasMountRef} className="scene-layer" />

          <GameplayHUD
            hud={hud}
            colorblindShapes={save.settings.colorblindShapes}
            isInteractive={phase === 'active'}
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

          {(phase === 'won' || phase === 'lost') && result && (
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

      {/* Settings Modal */}
      {settingsOpen && (
        <SettingsModal
          settings={save.settings}
          onChange={handleSettingsChange}
          onResetProgress={handleResetProgress}
          onClose={() => {
            audio.playClick();
            setSettingsOpen(false);
          }}
        />
      )}

      {/* 4-Color Stripe Wipe Transition */}
      <StripeWipe active={wipeActive} />
    </div>
  );
}

export default App;
