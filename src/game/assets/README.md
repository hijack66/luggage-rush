# Luggage Rush — Reusable Asset Library

All reusable assets and registries are centralized here so new airports, countries, and seasonal themes (Christmas, Halloween, Summer) can be added without modifying gameplay code.

## Folder Map
- `public/sprites/*.png` — 149 crisp lossless transparent luggage & rare item sprites (`s1_*`, `s2_*`, `s3_*`).
- `public/props/prop_*.png` — 19 crisp lossless transparent airport ground equipment props (`prop_1`–`prop_17`, `prop_19`, `prop_20`).
- `public/logo.png`, `public/apple-touch-icon.png`, `public/icon-192.png`, `public/icon-512.png`, `public/favicon-32.png` — Minimal branding & official PWA/iOS icons.
- `src/game/assets/themes.ts` — Seasonal theme configs (`default`, `christmas`, `halloween`, `summer`) with optional `spriteOverrides` & `propOverrides`.
- `src/game/assets/index.ts` — Unified barrel registry (`BRAND_ASSETS`, `AIRPORT_EQUIPMENT_CATALOG`, `TYPOGRAPHY_TOKENS`, builders, audio, flags).
- `src/components/CountryFlag.tsx` — Exact vector SVG national flags for all 57 countries (Iran strictly green, white, and red horizontal stripes with zero central emblem).
- `src/game/mapLandmarks.tsx` & `src/game/landmarks.ts` — 30 matching 2D map & 3D stage landmarks.
- `src/game/audio.ts` — Ambient minimal airport music loop, PA announcement chimes, conveyor hum, and luggage bounce/slide/drop SFX.

## Adding a Seasonal Theme
1. Add seasonal PNGs under `public/sprites/seasonal/<theme>/` (no need to replace defaults).
2. Add or edit a theme entry in `SEASON_THEMES` inside `themes.ts` with `spriteOverrides` and palette tokens.
3. Update `ACTIVE_SEASON_THEME` — all belts, curtains, start screen, map borders, and sprites update automatically.
