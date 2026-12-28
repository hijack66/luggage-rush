import type { SaveData, Settings, StageResult } from './types';
import { AIRPORTS } from './airports';

const STORAGE_KEY = 'nmb_luggage_rush_v1';

export const DEFAULT_SETTINGS: Settings = {
  sfxEnabled: true,
  musicEnabled: true,
  difficulty: 'normal',
  colorblindShapes: true,
  reduceMotion: false,
};

export function createInitialSave(): SaveData {
  return {
    unlockedStage: 1,
    stages: {},
    settings: { ...DEFAULT_SETTINGS },
  };
}

export function loadSave(): SaveData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialSave();
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    return {
      unlockedStage: Math.max(
        1,
        Math.min(AIRPORTS.length, Number(parsed.unlockedStage) || 1),
      ),
      stages: parsed.stages && typeof parsed.stages === 'object' ? parsed.stages : {},
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings ?? {}),
      },
    };
  } catch {
    return createInitialSave();
  }
}

export function persistSave(data: SaveData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or privacy-mode errors gracefully
  }
}

export function recordStageResult(
  prev: SaveData,
  airportId: string,
  stageNum: number,
  result: StageResult,
): { save: SaveData; newUnlock: boolean } {
  const existing = prev.stages[airportId] ?? { stars: 0, bestScore: 0, bestChain: 0 };
  const updatedStages = {
    ...prev.stages,
    [airportId]: {
      stars: Math.max(existing.stars, result.stars),
      bestScore: Math.max(existing.bestScore, result.score),
      bestChain: Math.max(existing.bestChain, result.bestChain),
    },
  };
  const nextUnlockTarget =
    result.won && result.stars >= 1
      ? Math.min(AIRPORTS.length, stageNum + 1)
      : prev.unlockedStage;
  const newUnlock = nextUnlockTarget > prev.unlockedStage;
  const next: SaveData = {
    ...prev,
    unlockedStage: Math.max(prev.unlockedStage, nextUnlockTarget),
    stages: updatedStages,
  };
  persistSave(next);
  return { save: next, newUnlock };
}
