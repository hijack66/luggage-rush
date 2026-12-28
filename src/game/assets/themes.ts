// Pluggable Seasonal Theme System for Luggage Rush
// Switch activeThemeId to 'christmas', 'halloween', or 'summer' to restyle
// the entire game (curtains, railings, map ocean, accents, background tints,
// and optional seasonal luggage overrides) without rebuilding core assets!

export type SeasonThemeId = 'default' | 'christmas' | 'halloween' | 'summer';

export interface SeasonTheme {
  id: SeasonThemeId;
  label: string;
  brandSkyTop: string;
  brandSkyMid: string;
  brandTealBottom: string;
  curtainPrimary: string;
  curtainSecondary: string;
  steelWallHex: string;
  steelTubeHex: string;
  stanchionHex: string;
  mapOceanTop: string;
  mapOceanBottom: string;
  continentBorder: string;
  accentPrimary: string;
  accentGold: string;
  /** Optional seasonal sprite overrides: baseSpriteId -> seasonalSpritePath */
  spriteOverrides?: Record<string, string>;
  /** Optional seasonal decorative prop overrides */
  propOverrides?: Record<string, string>;
  /** Optional ambient particle effect hint */
  ambientEffect?: 'none' | 'snow' | 'leaves' | 'sunburst';
}

export const SEASON_THEMES: Record<SeasonThemeId, SeasonTheme> = {
  default: {
    id: 'default',
    label: 'Classic Airport',
    brandSkyTop: '#4cc4ff',
    brandSkyMid: '#68d4f8',
    brandTealBottom: '#24cfa6',
    curtainPrimary: '#11141c',
    curtainSecondary: '#0a0c10',
    steelWallHex: '#b8c4d4',
    steelTubeHex: '#e9eef5',
    stanchionHex: '#333d4d',
    mapOceanTop: '#8ad8f8',
    mapOceanBottom: '#65c4ee',
    continentBorder: '#4ca2be',
    accentPrimary: '#ef2c56',
    accentGold: '#ffb703',
    ambientEffect: 'none',
  },
  christmas: {
    id: 'christmas',
    label: 'Winter Holiday',
    brandSkyTop: '#6ec6f5',
    brandSkyMid: '#b5e3fc',
    brandTealBottom: '#e2f4ff',
    curtainPrimary: '#11141c',
    curtainSecondary: '#0a0c10',
    steelWallHex: '#c7d2e0',
    steelTubeHex: '#f1f5f9',
    stanchionHex: '#334155',
    mapOceanTop: '#96d5f7',
    mapOceanBottom: '#71bfe8',
    continentBorder: '#5298c4',
    accentPrimary: '#dc2626',
    accentGold: '#fbbf24',
    ambientEffect: 'snow',
  },
  halloween: {
    id: 'halloween',
    label: 'Spooky Night',
    brandSkyTop: '#312e81',
    brandSkyMid: '#4c1d95',
    brandTealBottom: '#f97316',
    curtainPrimary: '#0e0b16',
    curtainSecondary: '#07050c',
    steelWallHex: '#94a3b8',
    steelTubeHex: '#cbd5e1',
    stanchionHex: '#1e293b',
    mapOceanTop: '#4338ca',
    mapOceanBottom: '#312e81',
    continentBorder: '#a855f7',
    accentPrimary: '#f97316',
    accentGold: '#facc15',
    ambientEffect: 'leaves',
  },
  summer: {
    id: 'summer',
    label: 'Sunny Summer',
    brandSkyTop: '#38bdf8',
    brandSkyMid: '#67e8f9',
    brandTealBottom: '#fde047',
    curtainPrimary: '#11141c',
    curtainSecondary: '#0a0c10',
    steelWallHex: '#cbd5e1',
    steelTubeHex: '#f8fafc',
    stanchionHex: '#334155',
    mapOceanTop: '#56ccf2',
    mapOceanBottom: '#2f80ed',
    continentBorder: '#0ea5e9',
    accentPrimary: '#f43f5e',
    accentGold: '#facc15',
    ambientEffect: 'sunburst',
  },
};

export const ACTIVE_SEASON_THEME: SeasonTheme = SEASON_THEMES.default;

export function resolveSpriteUrl(spriteId: string, theme: SeasonTheme = ACTIVE_SEASON_THEME): string {
  return theme.spriteOverrides?.[spriteId] ?? `./sprites/${spriteId}.png`;
}

export function resolvePropUrl(propId: string, theme: SeasonTheme = ACTIVE_SEASON_THEME): string {
  return theme.propOverrides?.[propId] ?? `./props/${propId}.png`;
}
