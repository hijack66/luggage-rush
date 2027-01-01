import { AIRPORTS } from './airports';
import {
  applyRunTelemetryToMissions,
  createInitialMissions,
  generateNextMission,
  getRankInfo,
} from './missions';
import { getNextZoneTier } from './puzzle/terminalData';
import type {
  PuzzleSaveData,
  PuzzleZoneId,
  PuzzleZoneLevels,
  SaveData,
  Settings,
  StageResult,
} from './types';

const STORAGE_KEY = 'nmb_luggage_rush_v2';
const LEGACY_KEY = 'nmb_luggage_rush_v1';

export const DEFAULT_SETTINGS: Settings = {
  sfxEnabled: true,
  musicEnabled: true,
  colorblindShapes: true,
  reduceMotion: false,
};

export function createInitialTerminalZones(): PuzzleZoneLevels {
  return {
    checkin: 0,
    baggage: 0,
    cafe: 0,
    security: 0,
    tower: 0,
    lounge: 0,
    gates: 0,
    plaza: 0,
  };
}

export function createInitialPuzzleSave(): PuzzleSaveData {
  return {
    currentLevel: 1,
    highestCleared: 0,
    stars: 0,
    totalStarsEarned: 0,
    streak: 0,
    bestStreak: 0,
    boosters: {
      undo: 3,
      shuffle: 2,
      magnet: 2,
    },
    terminalZones: createInitialTerminalZones(),
    levelBestStars: {},
  };
}

export function createInitialSave(): SaveData {
  return {
    playerName: '',
    language: 'en',
    unlockedStage: 1,
    coins: 0,
    xp: 0,
    endlessBestScore: 0,
    missions: createInitialMissions(),
    missionSeed: 10,
    unlockedSkins: ['classic'],
    equippedSkin: 'classic',
    stages: {},
    settings: { ...DEFAULT_SETTINGS },
    puzzle: createInitialPuzzleSave(),
  };
}

function hydratePuzzleSave(raw: Partial<PuzzleSaveData> | undefined): PuzzleSaveData {
  const def = createInitialPuzzleSave();
  if (!raw || typeof raw !== 'object') return def;
  const zones = createInitialTerminalZones();
  if (raw.terminalZones && typeof raw.terminalZones === 'object') {
    for (const k of Object.keys(zones) as PuzzleZoneId[]) {
      const v = Number((raw.terminalZones as Record<string, unknown>)[k]);
      zones[k] = Number.isFinite(v) ? Math.max(0, Math.min(3, Math.floor(v))) : 0;
    }
  }
  const bestStars: Record<number, number> = {};
  if (raw.levelBestStars && typeof raw.levelBestStars === 'object') {
    for (const [k, v] of Object.entries(raw.levelBestStars)) {
      const lv = Number(k);
      const st = Number(v);
      if (Number.isFinite(lv) && lv >= 1 && Number.isFinite(st)) {
        bestStars[lv] = Math.max(1, Math.min(3, Math.floor(st)));
      }
    }
  }
  return {
    currentLevel: Math.max(1, Math.floor(Number(raw.currentLevel) || 1)),
    highestCleared: Math.max(0, Math.floor(Number(raw.highestCleared) || 0)),
    stars: Math.max(0, Math.floor(Number(raw.stars) || 0)),
    totalStarsEarned: Math.max(0, Math.floor(Number(raw.totalStarsEarned) || 0)),
    streak: Math.max(0, Math.floor(Number(raw.streak) || 0)),
    bestStreak: Math.max(0, Math.floor(Number(raw.bestStreak) || 0)),
    boosters: {
      undo: Math.max(0, Math.floor(Number(raw.boosters?.undo ?? def.boosters.undo))),
      shuffle: Math.max(0, Math.floor(Number(raw.boosters?.shuffle ?? def.boosters.shuffle))),
      magnet: Math.max(0, Math.floor(Number(raw.boosters?.magnet ?? def.boosters.magnet))),
    },
    terminalZones: zones,
    levelBestStars: bestStars,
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
    const missions =
      Array.isArray(parsed.missions) && parsed.missions.length === 3
        ? parsed.missions
        : createInitialMissions();
    return {
      playerName: typeof parsed.playerName === 'string' ? parsed.playerName.trim().slice(0, 22) : '',
      language: validLangs.includes(parsed.language ?? '')
        ? (parsed.language as SaveData['language'])
        : 'en',
      unlockedStage: Math.max(
        1,
        Math.min(AIRPORTS.length, Number(parsed.unlockedStage) || 1),
      ),
      coins: Math.max(0, Math.floor(Number(parsed.coins) || 0)),
      xp: Math.max(0, Math.floor(Number(parsed.xp) || 0)),
      endlessBestScore: Math.max(0, Math.floor(Number(parsed.endlessBestScore) || 0)),
      missions,
      missionSeed: Math.max(10, Math.floor(Number(parsed.missionSeed) || 10)),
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
      puzzle: hydratePuzzleSave(parsed.puzzle),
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
): { save: SaveData; newUnlock: boolean; newRecord: boolean; rankedUpTo?: string } {
  const prevRank = getRankInfo(prev.xp);
  const nextXp = prev.xp + (result.xpEarned || 0);
  const nextRank = getRankInfo(nextXp);
  const rankedUpTo = nextRank.index > prevRank.index ? nextRank.title : undefined;
  const rankBonusCoins = rankedUpTo ? 50 : 0;

  const updatedMissions = applyRunTelemetryToMissions(prev.missions, result.telemetry);

  if (result.isEndless) {
    const newRecord = result.score > prev.endlessBestScore && result.score > 0;
    const next: SaveData = {
      ...prev,
      xp: nextXp,
      endlessBestScore: Math.max(prev.endlessBestScore, result.score),
      coins: prev.coins + result.coinsEarned + rankBonusCoins,
      missions: updatedMissions,
    };
    persistSave(next);
    return { save: next, newUnlock: false, newRecord, rankedUpTo };
  }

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
    xp: nextXp,
    unlockedStage: Math.max(prev.unlockedStage, nextUnlockTarget),
    coins: prev.coins + result.coinsEarned + bonusCoins + rankBonusCoins,
    missions: updatedMissions,
    stages: updatedStages,
  };
  persistSave(next);
  return { save: next, newUnlock, newRecord, rankedUpTo };
}

export function claimMissionReward(prev: SaveData, missionId: string): SaveData {
  const target = prev.missions.find((m) => m.id === missionId);
  if (!target || target.claimed || target.progress < target.target) {
    return prev;
  }
  const otherKinds = prev.missions.filter((m) => m.id !== missionId).map((m) => m.kind);
  const nextSeed = prev.missionSeed + 1;
  const replacement = generateNextMission(nextSeed, otherKinds);
  const next: SaveData = {
    ...prev,
    coins: prev.coins + target.reward,
    missionSeed: nextSeed,
    missions: prev.missions.map((m) => (m.id === missionId ? replacement : m)),
  };
  persistSave(next);
  return next;
}

export interface PuzzleWinInput {
  level: number;
  starsEarned: number; // 1..3
  coinsEarned: number;
  xpEarned: number;
  isBoss: boolean;
}

export function recordPuzzleWin(
  prev: SaveData,
  input: PuzzleWinInput,
): { save: SaveData; rankedUpTo?: string; newStreak: number; boosterGift?: 'undo' | 'shuffle' | 'magnet' } {
  const prevRank = getRankInfo(prev.xp);
  const nextXp = prev.xp + Math.max(0, Math.round(input.xpEarned));
  const nextRank = getRankInfo(nextXp);
  const rankedUpTo = nextRank.index > prevRank.index ? nextRank.title : undefined;
  const rankBonusCoins = rankedUpTo ? 50 : 0;

  const newStreak = prev.puzzle.streak + 1;
  // Every 3-win streak gifts a free booster for that addictive "don't lose my streak!" feel
  let boosterGift: 'undo' | 'shuffle' | 'magnet' | undefined;
  const nextBoosters = { ...prev.puzzle.boosters };
  if (newStreak > 0 && newStreak % 3 === 0) {
    const cycle: ('undo' | 'shuffle' | 'magnet')[] = ['undo', 'shuffle', 'magnet'];
    boosterGift = cycle[(newStreak / 3 - 1) % cycle.length];
    nextBoosters[boosterGift] += 1;
  }

  // Always award full spendable stars on first clear, or star delta on replays (min +1 star on any replay win so grinding is always rewarding!)
  const prevBest = prev.puzzle.levelBestStars[input.level] ?? 0;
  const spendableStarsAdded =
    prevBest === 0 ? input.starsEarned : Math.max(1, input.starsEarned - prevBest);

  const next: SaveData = {
    ...prev,
    xp: nextXp,
    coins: prev.coins + Math.max(0, Math.round(input.coinsEarned)) + rankBonusCoins,
    puzzle: {
      ...prev.puzzle,
      currentLevel: Math.max(prev.puzzle.currentLevel, input.level + 1),
      highestCleared: Math.max(prev.puzzle.highestCleared, input.level),
      stars: prev.puzzle.stars + spendableStarsAdded,
      totalStarsEarned: prev.puzzle.totalStarsEarned + spendableStarsAdded,
      streak: newStreak,
      bestStreak: Math.max(prev.puzzle.bestStreak, newStreak),
      boosters: nextBoosters,
      levelBestStars: {
        ...prev.puzzle.levelBestStars,
        [input.level]: Math.max(prevBest, input.starsEarned),
      },
    },
  };
  persistSave(next);
  return { save: next, rankedUpTo, newStreak, boosterGift };
}

export function recordPuzzleLoss(prev: SaveData): SaveData {
  if (prev.puzzle.streak === 0) return prev;
  const next: SaveData = {
    ...prev,
    puzzle: {
      ...prev.puzzle,
      streak: 0,
    },
  };
  persistSave(next);
  return next;
}

export function consumePuzzleBooster(
  prev: SaveData,
  kind: 'undo' | 'shuffle' | 'magnet',
  coinFallbackCost: number,
): { save: SaveData; ok: boolean; paidWithCoins: boolean } {
  if (prev.puzzle.boosters[kind] > 0) {
    const next: SaveData = {
      ...prev,
      puzzle: {
        ...prev.puzzle,
        boosters: {
          ...prev.puzzle.boosters,
          [kind]: prev.puzzle.boosters[kind] - 1,
        },
      },
    };
    persistSave(next);
    return { save: next, ok: true, paidWithCoins: false };
  }
  if (prev.coins >= coinFallbackCost) {
    const next: SaveData = {
      ...prev,
      coins: prev.coins - coinFallbackCost,
    };
    persistSave(next);
    return { save: next, ok: true, paidWithCoins: true };
  }
  return { save: prev, ok: false, paidWithCoins: false };
}

export function spendCoinsForRescue(prev: SaveData, cost: number): { save: SaveData; ok: boolean } {
  if (prev.coins < cost) return { save: prev, ok: false };
  const next: SaveData = {
    ...prev,
    coins: prev.coins - cost,
  };
  persistSave(next);
  return { save: next, ok: true };
}

export function upgradeTerminalZone(
  prev: SaveData,
  zoneId: PuzzleZoneId,
): { save: SaveData; upgradedTo: number | null } {
  const curLv = prev.puzzle.terminalZones[zoneId] ?? 0;
  const spec = getNextZoneTier(zoneId, curLv);
  if (!spec) return { save: prev, upgradedTo: null };
  if (prev.puzzle.stars < spec.starCost || prev.coins < spec.coinCost) {
    return { save: prev, upgradedTo: null };
  }
  const next: SaveData = {
    ...prev,
    coins: prev.coins - spec.coinCost,
    puzzle: {
      ...prev.puzzle,
      stars: prev.puzzle.stars - spec.starCost,
      terminalZones: {
        ...prev.puzzle.terminalZones,
        [zoneId]: spec.level,
      },
    },
  };
  persistSave(next);
  return { save: next, upgradedTo: spec.level };
}

