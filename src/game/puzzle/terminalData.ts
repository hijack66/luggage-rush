import type { PuzzleZoneId, PuzzleZoneLevels } from '../types';

export interface ZoneTierSpec {
  level: 1 | 2 | 3;
  starCost: number;
  coinCost: number;
  perkShort: string;
  visualTitle: string;
}

export interface TerminalZoneDef {
  id: PuzzleZoneId;
  name: string;
  emoji: string;
  accent: string;
  darkAccent: string;
  description: string;
  /** Position in diorama SVG viewBox (0..400 x 0..270) */
  pinX: number;
  pinY: number;
  tiers: [ZoneTierSpec, ZoneTierSpec, ZoneTierSpec];
}

export const TERMINAL_ZONES: TerminalZoneDef[] = [
  {
    id: 'checkin',
    name: 'Check-in Hall',
    emoji: '🛎️',
    accent: '#2b82f6',
    darkAccent: '#1a54ba',
    description: 'Boosts puzzle coin rewards on every cleared bay.',
    pinX: 84,
    pinY: 162,
    tiers: [
      { level: 1, starCost: 1, coinCost: 0, perkShort: '+15% Coins', visualTitle: 'Express Desk' },
      { level: 2, starCost: 3, coinCost: 60, perkShort: '+30% Coins', visualTitle: 'Smart Kiosks' },
      { level: 3, starCost: 5, coinCost: 140, perkShort: '+50% Coins', visualTitle: 'Grand Atrium' },
    ],
  },
  {
    id: 'tower',
    name: 'Control Tower',
    emoji: '🗼',
    accent: '#8a4df5',
    darkAccent: '#5c24c2',
    description: 'Radar reveals upcoming Gate Trolleys in the queue.',
    pinX: 332,
    pinY: 78,
    tiers: [
      { level: 1, starCost: 1, coinCost: 20, perkShort: 'See 2 Next', visualTitle: 'Radio Mast' },
      { level: 2, starCost: 3, coinCost: 80, perkShort: 'See 3 Next', visualTitle: 'Radar Dome' },
      { level: 3, starCost: 5, coinCost: 160, perkShort: 'See 4 Next', visualTitle: 'Sky Beacon' },
    ],
  },
  {
    id: 'baggage',
    name: 'Baggage Carousel',
    emoji: '🧳',
    accent: '#20cba1',
    darkAccent: '#118c6e',
    description: 'Grants free Undo moves at the start of every puzzle.',
    pinX: 166,
    pinY: 198,
    tiers: [
      { level: 1, starCost: 2, coinCost: 30, perkShort: '+1 Free Undo', visualTitle: 'Steel Belt' },
      { level: 2, starCost: 4, coinCost: 90, perkShort: '+2 Free Undos', visualTitle: 'Twin Loop' },
      { level: 3, starCost: 6, coinCost: 180, perkShort: '+3 Free Undos', visualTitle: 'Hyper Sorter' },
    ],
  },
  {
    id: 'cafe',
    name: 'Duty-Free Café',
    emoji: '☕',
    accent: '#ff8a2b',
    darkAccent: '#c45808',
    description: 'Pays bonus tip coins every time a trolley rolls out full.',
    pinX: 248,
    pinY: 176,
    tiers: [
      { level: 1, starCost: 2, coinCost: 40, perkShort: '+4🪙 / Trolley', visualTitle: 'Coffee Cart' },
      { level: 2, starCost: 4, coinCost: 100, perkShort: '+8🪙 / Trolley', visualTitle: 'Bistro Bar' },
      { level: 3, starCost: 6, coinCost: 200, perkShort: '+15🪙 / Trolley', visualTitle: 'Sky Terrace' },
    ],
  },
  {
    id: 'security',
    name: 'Security X-Ray',
    emoji: '🔍',
    accent: '#0ea5e9',
    darkAccent: '#0369a1',
    description: 'Scans and reveals hidden "?" Mystery Bags at level start.',
    pinX: 120,
    pinY: 122,
    tiers: [
      { level: 1, starCost: 2, coinCost: 50, perkShort: 'Scan 1 "?" Bag', visualTitle: 'Arch Gate' },
      { level: 2, starCost: 4, coinCost: 120, perkShort: 'Scan 3 "?" Bags', visualTitle: 'Dual X-Ray' },
      { level: 3, starCost: 7, coinCost: 220, perkShort: 'Scan ALL "?"', visualTitle: 'Quantum Scan' },
    ],
  },
  {
    id: 'lounge',
    name: 'VIP Lounge',
    emoji: '👑',
    accent: '#ffbf21',
    darkAccent: '#c98c04',
    description: 'Charges a free VIP Magnet booster automatically.',
    pinX: 286,
    pinY: 132,
    tiers: [
      { level: 1, starCost: 3, coinCost: 70, perkShort: 'Free Magnet / 3 Lv', visualTitle: 'Gold Sofa' },
      { level: 2, starCost: 5, coinCost: 150, perkShort: 'Free Magnet / 2 Lv', visualTitle: 'Champagne Deck' },
      { level: 3, starCost: 8, coinCost: 260, perkShort: 'Free Magnet Every Lv', visualTitle: 'Royal Penthouse' },
    ],
  },
  {
    id: 'gates',
    name: 'Boarding Gates',
    emoji: '✈️',
    accent: '#ef2c56',
    darkAccent: '#b91c40',
    description: 'Expands apron capacity — Level 3 unlocks a permanent 6th Tray Slot!',
    pinX: 204,
    pinY: 112,
    tiers: [
      { level: 1, starCost: 3, coinCost: 80, perkShort: '+15% XP', visualTitle: 'Gate Bridge' },
      { level: 2, starCost: 5, coinCost: 160, perkShort: '50% Off Rescue', visualTitle: 'Twin Jetways' },
      { level: 3, starCost: 9, coinCost: 300, perkShort: '6th Tray Slot!', visualTitle: 'Mega Concourse' },
    ],
  },
  {
    id: 'plaza',
    name: 'Landmark Plaza',
    emoji: '🏛️',
    accent: '#ec4899',
    darkAccent: '#be185d',
    description: 'Showcases your world-tour monument & multiplies Dispatcher XP.',
    pinX: 60,
    pinY: 212,
    tiers: [
      { level: 1, starCost: 2, coinCost: 45, perkShort: '+15% XP', visualTitle: 'Fountain Square' },
      { level: 2, starCost: 4, coinCost: 120, perkShort: '+30% XP', visualTitle: 'Globe Monument' },
      { level: 3, starCost: 7, coinCost: 240, perkShort: '+50% XP', visualTitle: 'World Trophy Park' },
    ],
  },
];

export interface TerminalPrestigeTier {
  tier: number;
  minTotalLevels: number;
  title: string;
  skyTop: string;
  skyBottom: string;
  groundColor: string;
}

export const TERMINAL_PRESTIGE_TIERS: TerminalPrestigeTier[] = [
  { tier: 1, minTotalLevels: 0, title: 'Sunny Airstrip', skyTop: '#6ecdf7', skyBottom: '#d8f4ff', groundColor: '#a8dfa0' },
  { tier: 2, minTotalLevels: 4, title: 'Regional Airfield', skyTop: '#54bdf5', skyBottom: '#cdeeff', groundColor: '#8cd68d' },
  { tier: 3, minTotalLevels: 9, title: 'City Hub Terminal', skyTop: '#4aa8f5', skyBottom: '#c5e8ff', groundColor: '#76cc85' },
  { tier: 4, minTotalLevels: 15, title: 'International Gateway', skyTop: '#3e8ef0', skyBottom: '#ffdfb8', groundColor: '#67c38a' },
  { tier: 5, minTotalLevels: 21, title: 'Grand NMB Mega-Terminal', skyTop: '#5c4ce6', skyBottom: '#ffb57a', groundColor: '#5bc096' },
];

export const MAX_TERMINAL_LEVELS = TERMINAL_ZONES.length * 3; // 24

export function getTotalTerminalLevels(zones: PuzzleZoneLevels): number {
  return TERMINAL_ZONES.reduce((sum, z) => sum + (zones[z.id] ?? 0), 0);
}

export function getTerminalPrestige(zones: PuzzleZoneLevels): TerminalPrestigeTier {
  const total = getTotalTerminalLevels(zones);
  let active = TERMINAL_PRESTIGE_TIERS[0];
  for (const tier of TERMINAL_PRESTIGE_TIERS) {
    if (total >= tier.minTotalLevels) active = tier;
  }
  return active;
}

export interface TerminalPerks {
  coinMultiplier: number;
  xpMultiplier: number;
  freeUndosPerLevel: number;
  trolleyBonusCoins: number;
  autoRevealMystery: number;
  queuePreviewCount: number;
  freeMagnetEveryN: number;
  rescueCost: number;
  baseTraySlots: number;
}

export function computeTerminalPerks(zones: PuzzleZoneLevels): TerminalPerks {
  const checkin = zones.checkin ?? 0;
  const baggage = zones.baggage ?? 0;
  const cafe = zones.cafe ?? 0;
  const security = zones.security ?? 0;
  const tower = zones.tower ?? 0;
  const lounge = zones.lounge ?? 0;
  const gates = zones.gates ?? 0;
  const plaza = zones.plaza ?? 0;

  return {
    coinMultiplier: [1, 1.15, 1.3, 1.5][checkin] ?? 1,
    xpMultiplier: ([1, 1.15, 1.3, 1.5][plaza] ?? 1) + (gates >= 1 ? 0.15 : 0),
    freeUndosPerLevel: [0, 1, 2, 3][baggage] ?? 0,
    trolleyBonusCoins: [0, 4, 8, 15][cafe] ?? 0,
    autoRevealMystery: [0, 1, 3, 99][security] ?? 0,
    queuePreviewCount: [1, 2, 3, 4][tower] ?? 1,
    freeMagnetEveryN: [0, 3, 2, 1][lounge] ?? 0,
    rescueCost: gates >= 2 ? 20 : 40,
    baseTraySlots: gates >= 3 ? 6 : 5,
  };
}

export function getNextZoneTier(
  zoneId: PuzzleZoneId,
  currentLevel: number,
): ZoneTierSpec | null {
  const def = TERMINAL_ZONES.find((z) => z.id === zoneId);
  if (!def || currentLevel >= 3) return null;
  return def.tiers[currentLevel] ?? null;
}

export function hasAffordableTerminalUpgrade(
  zones: PuzzleZoneLevels,
  stars: number,
  coins: number,
): boolean {
  return TERMINAL_ZONES.some((z) => {
    const next = getNextZoneTier(z.id, zones[z.id] ?? 0);
    return next !== null && stars >= next.starCost && coins >= next.coinCost;
  });
}
