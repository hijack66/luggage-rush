export type ShapeKind =
  | 'circle'
  | 'triangle'
  | 'star'
  | 'square'
  | 'diamond'
  | 'hex';

export type SpecialKind =
  | 'normal'
  | 'vip'
  | 'mystery'
  | 'fragile'
  | 'contraband'
  | 'airport_item';

export type BagModelKind =
  | 'suitcase'
  | 'cat'
  | 'golf'
  | 'gift'
  | 'surfboard'
  | 'duffel';

export type RegionId =
  | 'middle-east'
  | 'africa'
  | 'europe'
  | 'americas'
  | 'asia-pacific';

export type GameScreen = 'intro' | 'start' | 'globe' | 'playing' | 'puzzle' | 'terminal';

export type GameplayPhase = 'briefing' | 'countdown' | 'active' | 'paused' | 'won' | 'lost';

export interface RegionInfo {
  id: RegionId;
  label: string;
  flag: string;
  startStage: number;
  endStage: number;
}

export interface DestinationBelt {
  id: string;
  city: string;
  flag: string;
  color: string;
  darkColor: string;
  textColor: string;
  shape: ShapeKind;
  side: 'left' | 'right';
  row: number;
}

export interface AirportTheme {
  bgTop: string;
  bgBottom: string;
  ocean: string;
  oceanDeep: string;
  accent: string;
  floorA: string;
  floorB: string;
  towerTrim: string;
}

export type LandmarkKind =
  | 'azadi'
  | 'burj'
  | 'galata'
  | 'pearl'
  | 'kingdom'
  | 'petra'
  | 'pyramid'
  | 'hassan'
  | 'kilimanjaro'
  | 'tablemountain'
  | 'zuma'
  | 'obelisk'
  | 'eiffel'
  | 'bigben'
  | 'colosseum'
  | 'sagrada'
  | 'windmill'
  | 'hallgrim'
  | 'empire'
  | 'cntower'
  | 'chichen'
  | 'machupicchu'
  | 'sugarloaf'
  | 'obelisco'
  | 'marina'
  | 'watarun'
  | 'nseoul'
  | 'tokyotower'
  | 'opera'
  | 'skytower';

export type TerminalTwist =
  | 'none'
  | 'turbo_surge'
  | 'convoy_pair'
  | 'foggy_terminal'
  | 'golden_hour'
  | 'hyper_hub';

export type MissionKind =
  | 'sort_bags'
  | 'pass_airport_items'
  | 'reach_chain'
  | 'sort_vip'
  | 'trigger_fever'
  | 'use_slowmo'
  | 'perfect_clear';

export interface MissionSlot {
  id: string;
  kind: MissionKind;
  target: number;
  progress: number;
  reward: number;
  claimed: boolean;
}

export interface RunTelemetry {
  sortedBags: number;
  airportItemsPassed: number;
  vipSorted: number;
  maxChain: number;
  feverTriggered: boolean;
  slowMoUsed: number;
  wonPerfect: boolean;
}

export interface AirportStage {
  stage: number; // 1..30 (0 = endless)
  id: string;
  region: RegionId;
  city: string;
  country: string;
  flag: string;
  airportName: string;
  lat: number;
  lon: number;
  totalBags: number;
  beltSpeed: number;
  spawnInterval: number;
  targetScore: number;
  targetChain: number;
  landmark: LandmarkKind;
  theme: AirportTheme;
  belts: DestinationBelt[];
  specialPool: SpecialKind[];
  introduces?: Exclude<SpecialKind, 'normal'>;
  twist: TerminalTwist;
  isBoss?: boolean;
  isEndless?: boolean;
}

export interface Settings {
  sfxEnabled: boolean;
  musicEnabled: boolean;
  colorblindShapes: boolean;
  reduceMotion: boolean;
}

export interface StageRecord {
  stars: number; // 0..5
  bestScore: number;
  bestChain: number;
}

export type PuzzleZoneId =
  | 'checkin'
  | 'baggage'
  | 'cafe'
  | 'security'
  | 'tower'
  | 'lounge'
  | 'gates'
  | 'plaza';

export type PuzzleZoneLevels = Record<PuzzleZoneId, number>;

export interface PuzzleSaveData {
  currentLevel: number;
  highestCleared: number;
  stars: number;
  totalStarsEarned: number;
  streak: number;
  bestStreak: number;
  boosters: {
    undo: number;
    shuffle: number;
    magnet: number;
  };
  terminalZones: PuzzleZoneLevels;
  levelBestStars: Record<number, number>;
}

export interface SaveData {
  playerName: string;
  language: 'en' | 'tr' | 'fa' | 'ar' | 'es' | 'fr';
  unlockedStage: number; // 1..30
  coins: number;
  xp: number;
  endlessBestScore: number;
  missions: MissionSlot[];
  missionSeed: number;
  unlockedSkins: string[];
  equippedSkin: string;
  stages: Record<string, StageRecord>;
  settings: Settings;
  puzzle: PuzzleSaveData;
}

export interface ProjectedBagTag {
  id: number;
  x: number;
  y: number;
  scale: number;
  visible: boolean;
  isActive: boolean;
  city: string;
  flag: string;
  color: string;
  textColor: string;
  shape: ShapeKind;
  special: SpecialKind;
  revealed: boolean;
  vipProgress: number;
  bobPhase: number;
  rejectHint: boolean;
  isDragging: boolean;
}

export interface ProjectedBeltSign {
  beltId: string;
  x: number;
  y: number;
  side: 'left' | 'right';
  city: string;
  flag: string;
  color: string;
  darkColor: string;
  textColor: string;
  shape: ShapeKind;
  row: number;
  hotkey: string;
  highlighted: boolean;
  pulseWrong: boolean;
  pulseRight: boolean;
}

export interface ProjectedGlobePin {
  stage: number;
  id: string;
  city: string;
  flag: string;
  x: number;
  y: number;
  visible: boolean;
  locked: boolean;
  selected: boolean;
  stars: number;
}

export interface FloatingPopup {
  id: number;
  x: number;
  y: number;
  text: string;
  subtext?: string;
  color: string;
}

export interface HudSnapshot {
  score: number;
  chain: number;
  bestChain: number;
  passesLeft: number; // 0..3
  rippingPassIndex: number | null;
  sortedCorrect: number;
  processed: number;
  totalBags: number;
  progress: number;
  feverActive: boolean;
  finalRushActive: boolean;
  slowMoCharge: number; // 0..1
  slowMoActive: boolean;
  slowMoLeft: number; // 0..1
  twistActive: TerminalTwist;
  twistLabel: string | null;
  isEndless: boolean;
  isBoss: boolean;
  coinsEarnedSoFar: number;
  hasContrabandOnBelt: boolean;
  bannerText: string | null;
  bannerTone?: 'normal' | 'fever' | 'rush' | 'slowmo' | 'golden' | 'boss';
  tags: ProjectedBagTag[];
  beltSigns: ProjectedBeltSign[];
  popups: FloatingPopup[];
  beltCount: number;
}

export interface StarBreakdown {
  passesStars: number; // 0..3
  scoreStar: boolean;
  chainStar: boolean;
}

export interface StageResult {
  won: boolean;
  score: number;
  targetScore: number;
  targetChain: number;
  correct: number;
  total: number;
  bestChain: number;
  passesLeft: number;
  stars: number; // 0..5
  breakdown: StarBreakdown;
  coinsEarned: number;
  newRecord: boolean;
  newUnlock: boolean;
  isEndless?: boolean;
  isBoss?: boolean;
  xpEarned: number;
  rankedUpTo?: string;
  telemetry: RunTelemetry;
}
