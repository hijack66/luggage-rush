import { AIRPORTS } from './airports';
import type { SaveData, Settings, StageResult } from './types';

const STORAGE_KEY = 'nmb_luggage_rush_v2';
const LEGACY_KEY = 'nmb_luggage_rush_v1';

export const DEFAULT_SETTINGS: Settings = {
  sfxEnabled: true,
  musicEnabled: true,
  colorblindShapes: true,
  reduceMotion: false,
};

export function createInitialSave(): SaveData {
  return {
    playerName: '',
    language: 'en',
    unlockedStage: 1,
    coins: 0,
    unlockedSkins: ['classic'],
    equippedSkin: 'classic',
    stages: {},
    settings: { ...DEFAULT_SETTINGS },
  };
}

export function loadSave(): SaveData {
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) || window.localStorage.getItem(LEGACY_KEY);
    if (!raw) return createInitialSave();
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const unlockedSkins =
      Array.isArray(parsed.unlockedSkins) && parsed.unlockedSkins.length > 0
        ? Array.from(new Set(['classic', ...parsed.unlockedSkins]))
        : ['classic'];
    const validLangs = ['en', 'tr', 'fa', 'ar', 'es', 'fr'];
    return {
      playerName: typeof parsed.playerName === 'string' ? parsed.playerName.trim().slice(0, 22) : '',
      language: validLangs.includes(parsed.language ?? '') ? (parsed.language as SaveData['language']) : 'en',
      unlockedStage: Math.max(
        1,
        Math.min(AIRPORTS.length, Number(parsed.unlockedStage) || 1),
      ),
      coins: Math.max(0, Math.floor(Number(parsed.coins) || 0)),
      unlockedSkins,
      equippedSkin: unlockedSkins.includes(parsed.equippedSkin ?? '')
        ? (parsed.equippedSkin as string)
        : 'classic',
      stages: parsed.stages && typeof parsed.stages === 'object' ? parsed.stages : {},
      settings: {
        sfxEnabled: parsed.settings?.sfxEnabled ?? DEFAULT_SETTINGS.sfxEnabled,
        musicEnabled: parsed.settings?.musicEnabled ?? DEFAULT_SETTINGS.musicEnabled,
        colorblindShapes:
          parsed.settings?.colorblindShapes ?? DEFAULT_SETTINGS.colorblindShapes,
        reduceMotion: parsed.settings?.reduceMotion ?? DEFAULT_SETTINGS.reduceMotion,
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
    // Ignore storage quota or private-mode errors
  }
}

export function recordStageResult(
  prev: SaveData,
  airportId: string,
  stageNum: number,
  result: StageResult,
): { save: SaveData; newUnlock: boolean; newRecord: boolean } {
  const existing = prev.stages[airportId] ?? { stars: 0, bestScore: 0, bestChain: 0 };
  const newRecord = result.score > existing.bestScore && existing.bestScore > 0;
  const starDelta = Math.max(0, result.stars - existing.stars);
  const bonusCoins = starDelta * 25;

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
    coins: prev.coins + result.coinsEarned + bonusCoins,
    stages: updatedStages,
  };
  persistSave(next);
  return { save: next, newUnlock, newRecord };
}
