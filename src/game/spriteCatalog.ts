export interface SpriteEntry {
  id: string;
  tier: 1 | 2 | 3 | 4;
  fragileBox?: boolean;
  bonusCoins?: number;
  darkTricky?: boolean;
  label?: string;
}

export const TIER_UNLOCK_INFO: Record<2 | 3 | 4, { stage: number; title: string; previewIds: string[] }> = {
  2: {
    stage: 6,
    title: 'Pet Carriers, Boxes & Coolers',
    previewIds: ['s1_15', 's1_19', 's1_26', 's1_4'],
  },
  3: {
    stage: 13,
    title: 'Snowboard, Cute Packs & Beach Gear',
    previewIds: ['s3_8', 's3_21', 's3_23', 's3_43'],
  },
  4: {
    stage: 21,
    title: 'Cameras, Vanity Kits & Tricky Items',
    previewIds: ['s3_36', 's3_40', 's3_46', 's3_52'],
  },
};

// Default Classic collection (Sheets 1 & 3 — 84 unique sliced items!)
const CLASSIC_SPRITES: SpriteEntry[] = [
  // TIER 1 (Stages 1-5): classic suitcases, duffels, backpacks
  ...([
    's1_0', 's1_1', 's1_2', 's1_3', 's1_5', 's1_6',
    's1_7', 's1_8', 's1_9', 's1_10', 's1_11', 's1_12', 's1_13', 's1_14',
    's3_0', 's3_1', 's3_2', 's3_3', 's3_4',
    's3_9', 's3_10', 's3_11', 's3_12', 's3_13', 's3_15', 's3_17', 's3_18',
  ] as const).map((id) => ({
    id,
    tier: 1 as const,
    darkTricky: id === 's1_10',
  })),

  // TIER 2 (Stages 6-12): pet carriers, cardboard boxes, coolers, golf bag & travel gear
  { id: 's1_4', tier: 2 },
  { id: 's1_15', tier: 2 },
  { id: 's1_16', tier: 2 },
  { id: 's1_17', tier: 2 },
  { id: 's1_18', tier: 2 },
  { id: 's1_19', tier: 2, fragileBox: true, label: 'Fragile Box' },
  { id: 's1_20', tier: 2 },
  { id: 's1_21', tier: 2 },
  { id: 's1_22', tier: 2 },
  { id: 's1_23', tier: 2, darkTricky: true },
  { id: 's1_24', tier: 2 },
  { id: 's1_25', tier: 2, darkTricky: true },
  { id: 's1_26', tier: 2 },
  { id: 's1_27', tier: 2, darkTricky: true },
  { id: 's1_28', tier: 2 },
  { id: 's1_29', tier: 2 },
  { id: 's3_7', tier: 2 },
  { id: 's3_16', tier: 2 },
  { id: 's3_24', tier: 2 },
  { id: 's3_25', tier: 2, fragileBox: true, label: 'Fragile Box' },
  { id: 's3_26', tier: 2 },
  { id: 's3_27', tier: 2 },

  // TIER 3 (Stages 13-20): snowboard, patterned suitcases, cute kid packs, beach & camping
  { id: 's3_5', tier: 3, bonusCoins: 6 },
  { id: 's3_6', tier: 3 },
  { id: 's3_8', tier: 3, bonusCoins: 10, label: 'Snowboard' },
  { id: 's3_14', tier: 3 },
  { id: 's3_19', tier: 3 },
  { id: 's3_20', tier: 3, darkTricky: true },
  { id: 's3_21', tier: 3, bonusCoins: 8, label: 'Bear Pack' },
  { id: 's3_22', tier: 3, bonusCoins: 8, label: 'Rocket Pack' },
  { id: 's3_23', tier: 3, bonusCoins: 12, label: 'Crown Pack' },
  { id: 's3_28', tier: 3 },
  { id: 's3_29', tier: 3 },
  { id: 's3_30', tier: 3 },
  { id: 's3_31', tier: 3, darkTricky: true },
  { id: 's3_32', tier: 3 },
  { id: 's3_33', tier: 3 },
  { id: 's3_34', tier: 3 },
  { id: 's3_35', tier: 3 },
  { id: 's3_42', tier: 3 },
  { id: 's3_43', tier: 3, bonusCoins: 10, label: 'Beach Ball' },
  { id: 's3_44', tier: 3 },

  // TIER 4 (Stages 21-30): camera, binoculars, vanity kit, first-aid, pet bowls & tiny tricky items
  { id: 's3_36', tier: 4, bonusCoins: 12, darkTricky: true, label: 'Camera' },
  { id: 's3_37', tier: 4, bonusCoins: 10, darkTricky: true, label: 'Binoculars' },
  { id: 's3_38', tier: 4 },
  { id: 's3_39', tier: 4 },
  { id: 's3_40', tier: 4, bonusCoins: 12, label: 'Vanity Kit' },
  { id: 's3_41', tier: 4 },
  { id: 's3_45', tier: 4, darkTricky: true },
  { id: 's3_46', tier: 4, bonusCoins: 10, label: 'First Aid' },
  { id: 's3_47', tier: 4 },
  { id: 's3_48', tier: 4 },
  { id: 's3_49', tier: 4 },
  { id: 's3_50', tier: 4 },
  { id: 's3_51', tier: 4 },
  { id: 's3_52', tier: 4, bonusCoins: 10, label: 'Gift Tote' },
  { id: 's3_53', tier: 4 },
];

// Sheet 2 Unlockable Theme Collections (65 exact sprites!)
const SKIN_SPRITES: Record<string, SpriteEntry[]> = {
  ocean: [
    ...(['s2_0', 's2_1', 's2_2', 's2_3', 's2_4', 's2_12', 's2_13', 's2_14', 's2_15'] as const).map(
      (id) => ({ id, tier: 1 as const, darkTricky: id === 's2_0' || id === 's2_4' }),
    ),
    { id: 's2_5', tier: 2 },
    { id: 's2_16', tier: 2 },
    { id: 's2_22', tier: 2 },
    { id: 's2_23', tier: 2, fragileBox: true },
    { id: 's2_24', tier: 2 },
    { id: 's2_25', tier: 2, darkTricky: true },
    { id: 's2_26', tier: 2, bonusCoins: 8 },
  ],
  safari: [
    ...(['s2_6', 's2_7', 's2_8', 's2_9', 's2_10', 's2_17', 's2_18', 's2_19', 's2_20'] as const).map(
      (id) => ({ id, tier: 1 as const }),
    ),
    { id: 's2_11', tier: 2 },
    { id: 's2_21', tier: 2 },
    { id: 's2_27', tier: 2 },
    { id: 's2_28', tier: 2, fragileBox: true },
    { id: 's2_29', tier: 2 },
    { id: 's2_30', tier: 2, bonusCoins: 8 },
    { id: 's2_31', tier: 2, darkTricky: true },
  ],
  pastel: [
    ...(['s2_32', 's2_33', 's2_34', 's2_35', 's2_36', 's2_44', 's2_45', 's2_46', 's2_47'] as const).map(
      (id) => ({ id, tier: 1 as const }),
    ),
    { id: 's2_37', tier: 2 },
    { id: 's2_48a', tier: 2, bonusCoins: 10 }, // star backpack
    { id: 's2_48b', tier: 2 }, // pink pet carrier
    { id: 's2_54', tier: 2 },
    { id: 's2_55', tier: 2, fragileBox: true },
    { id: 's2_56', tier: 2 },
    { id: 's2_57', tier: 2 },
    { id: 's2_58', tier: 2, bonusCoins: 8 },
  ],
  stealth: [
    ...(['s2_38', 's2_39', 's2_40', 's2_41', 's2_42', 's2_49', 's2_50', 's2_51', 's2_52'] as const).map(
      (id) => ({ id, tier: 1 as const, darkTricky: true }),
    ),
    { id: 's2_43', tier: 2, darkTricky: true, bonusCoins: 10 },
    { id: 's2_53', tier: 2, darkTricky: true },
    { id: 's2_59', tier: 2, darkTricky: true },
    { id: 's2_60', tier: 2, fragileBox: true, darkTricky: true },
    { id: 's2_61', tier: 2, darkTricky: true },
    { id: 's2_62', tier: 2, darkTricky: true },
    { id: 's2_63', tier: 2, darkTricky: true, bonusCoins: 10 },
  ],
};

export function getMaxTierForStage(stageNum: number): 1 | 2 | 3 | 4 {
  if (stageNum >= 21) return 4;
  if (stageNum >= 13) return 3;
  if (stageNum >= 6) return 2;
  return 1;
}

export function pickSpriteForStage(
  stageNum: number,
  skinId: string,
  isFinalRush: boolean,
): SpriteEntry {
  const maxTier = getMaxTierForStage(stageNum);

  if (skinId !== 'classic' && SKIN_SPRITES[skinId]) {
    const skinPool = SKIN_SPRITES[skinId];
    // On Tier 3/4 stages, blend 70% equipped Sheet 2 theme + 30% Tier 3/4 classic rarities so progression still feels rich!
    if (maxTier >= 3 && Math.random() < 0.3) {
      const highClassic = CLASSIC_SPRITES.filter((s) => s.tier >= 3 && s.tier <= maxTier);
      if (highClassic.length > 0) {
        return highClassic[Math.floor(Math.random() * highClassic.length)];
      }
    }
    const tierFiltered = skinPool.filter((s) => s.tier <= Math.min(2, maxTier));
    const pool = tierFiltered.length > 0 ? tierFiltered : skinPool;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  let pool = CLASSIC_SPRITES.filter((s) => s.tier <= maxTier);
  // Final Rush spawns more dark/tricky items & rare bonus items for high-stakes excitement!
  if (isFinalRush) {
    const tricky = pool.filter((s) => s.darkTricky || s.bonusCoins);
    if (tricky.length > 0 && Math.random() < 0.55) {
      pool = tricky;
    }
  } else if (maxTier >= 2 && Math.random() < 0.45) {
    // Slightly favor newly unlocked tier items so players keep discovering fresh gear!
    const newest = pool.filter((s) => s.tier === maxTier);
    if (newest.length > 0) pool = newest;
  }

  return pool[Math.floor(Math.random() * pool.length)];
}

export function getTierUnlockForStage(stageNum: number) {
  if (stageNum === 6) return TIER_UNLOCK_INFO[2];
  if (stageNum === 13) return TIER_UNLOCK_INFO[3];
  if (stageNum === 21) return TIER_UNLOCK_INFO[4];
  return null;
}
