export type ShapeKind =
  | 'circle'
  | 'triangle'
  | 'star'
  | 'square'
  | 'diamond'
  | 'hex';

export type SpecialKind = 'normal' | 'vip' | 'mystery' | 'fragile' | 'contraband';

export type BagModelKind =
  | 'suitcase'
  | 'cat'
  | 'golf'
  | 'gift'
  | 'surfboard'
  | 'duffel';

export type Difficulty = 'chill' | 'normal' | 'rush';

export type GameScreen =
  | 'intro'
  | 'title'
  | 'globe'
  | 'playing';

export type GameplayPhase = 'briefing' | 'countdown' | 'active' | 'paused' | 'won' | 'lost';

export interface DestinationBelt {
  id: string;
  city: string;
  flag: string;
  color: string;
  darkColor: string;
  textColor: string;
  shape: ShapeKind;
  side: 'left' | 'right';
  row: number; // 0 = top row, 1 = middle, 2 = bottom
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
  | 'pyramid'
  | 'eiffel'
  | 'bigben'
  | 'hallgrim'
  | 'empire'
  | 'sugarloaf'
  | 'opera'
  | 'marina'
  | 'tokyotower';

export interface AirportStage {
  stage: number; // 1..12
  id: string;
  city: string;
  country: string;
  flag: string;
  airportName: string;
  lat: number;
  lon: number;
  totalBags: number;
  beltSpeed: number; // units per second at normal difficulty
  spawnInterval: number; // seconds between spawns at normal difficulty
  landmark: LandmarkKind;
  theme: AirportTheme;
  belts: DestinationBelt[];
  specialPool: SpecialKind[];
  introduces?: Exclude<SpecialKind, 'normal'>;
}

export interface Settings {
  sfxEnabled: boolean;
  musicEnabled: boolean;
  difficulty: Difficulty;
  colorblindShapes: boolean;
  reduceMotion: boolean;
}

export interface StageRecord {
  stars: number; // 0..3
  bestScore: number;
  bestChain: number;
}

export interface SaveData {
  unlockedStage: number; // 1..12 (1 = Tehran unlocked initially)
  stages: Record<string, StageRecord>;
  settings: Settings;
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
  vipProgress: number; // 0..1 remaining time ratio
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
  visible: boolean; // facing camera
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
  passesLeft: number; // 0..3 boarding passes
  rippingPassIndex: number | null;
  sortedCorrect: number;
  processed: number;
  totalBags: number;
  progress: number; // 0..1
  hasContrabandOnBelt: boolean;
  bannerText: string | null;
  tags: ProjectedBagTag[];
  beltSigns: ProjectedBeltSign[];
  popups: FloatingPopup[];
  beltCount: number;
}

export interface StageResult {
  won: boolean;
  score: number;
  correct: number;
  total: number;
  bestChain: number;
  passesLeft: number;
  stars: number;
  newUnlock: boolean;
}
