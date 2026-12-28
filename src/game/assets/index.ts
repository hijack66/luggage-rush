// Reusable Luggage Rush Asset Library — Unified Registry
// Single source of truth connecting sprites, airport equipment, branding,
// flags, landmarks, UI tokens, audio cues, and seasonal theme overrides.

export * from './themes';
export { TIER_UNLOCK_INFO, getMaxTierForStage, pickSpriteForStage, getTierUnlockForStage } from '../spriteCatalog';
export { LUGGAGE_SKINS, getSkinById } from '../skins';
export { AIRPORTS, REGIONS } from '../airports';
export { buildAirportProp, buildSpriteBag } from '../spriteBagBuilder';
export { buildLandmark } from '../landmarks';
export { MapLandmarkSVG, MapAirlinerSVG } from '../mapLandmarks';
export { CountryFlag, getFlagIso } from '../../components/CountryFlag';
export { audio } from '../audio';

export const BRAND_ASSETS = {
  logoTransparent: './logo.png',
  appleTouchIcon: './apple-touch-icon.png',
  icon192: './icon-192.png',
  icon512: './icon-512.png',
  favicon32: './favicon-32.png',
  airlineName: 'NMB AIR',
  studioName: 'NMB Studios',
  studioTagline: 'Never Met Before',
} as const;

export const AIRPORT_EQUIPMENT_CATALOG = [
  { id: 'prop_1', name: 'Walk-Through Metal Detector', zone: 'security' },
  { id: 'prop_2', name: 'X-Ray Security Scanner', zone: 'security' },
  { id: 'prop_3', name: 'Empty Push Trolley', zone: 'terminal' },
  { id: 'prop_4', name: 'Caged Baggage Cart', zone: 'ramp' },
  { id: 'prop_5', name: 'Check-In Counter Desk', zone: 'terminal' },
  { id: 'prop_6', name: 'Queue Stanchions', zone: 'terminal' },
  { id: 'prop_7', name: 'Waiting Area Bench', zone: 'terminal' },
  { id: 'prop_8', name: 'Departures Board', zone: 'terminal' },
  { id: 'prop_9', name: 'Gate Directional Signpost', zone: 'terminal' },
  { id: 'prop_10', name: 'Potted Snake Plant', zone: 'decor' },
  { id: 'prop_11', name: 'Airport Tug Tractor', zone: 'ramp' },
  { id: 'prop_12', name: 'Baggage Trailer Cart', zone: 'ramp' },
  { id: 'prop_13', name: 'Boarding Stairs Truck', zone: 'ramp' },
  { id: 'prop_14', name: 'Jet Bridge', zone: 'ramp' },
  { id: 'prop_15', name: 'Floor Scrubber Machine', zone: 'terminal' },
  { id: 'prop_16', name: 'Luggage Weight Scale (23.5 kg)', zone: 'security' },
  { id: 'prop_17', name: 'Mobile Belt Loader Truck', zone: 'ramp' },
  { id: 'prop_19', name: 'Netted Cargo Cart', zone: 'ramp' },
  { id: 'prop_20', name: 'Cone Utility Cart', zone: 'ramp' },
] as const;

export const TYPOGRAPHY_TOKENS = {
  brandFont: "'Fredoka', ui-rounded, 'SF Pro Rounded', sans-serif",
  uiFont: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
} as const;
