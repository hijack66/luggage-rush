export interface LuggagePaletteSwatch {
  main: string;
  rib: string;
  accent: string;
  handle: string;
  spec: string;
}

export interface LuggageSkin {
  id: string;
  name: string;
  tagline: string;
  cost: number;
  preview: string[]; // 3 swatch colors for shop preview
  palettes: LuggagePaletteSwatch[];
}

export const LUGGAGE_SKINS: LuggageSkin[] = [
  {
    id: 'classic',
    name: 'Classic Toy',
    tagline: 'Cobalt, purple & tangerine',
    cost: 0,
    preview: ['#3b7cff', '#8b46f5', '#ff7f1f'],
    palettes: [
      { main: '#3b7cff', rib: '#1e50c9', accent: '#ff6d1f', handle: '#2f2559', spec: '#8dc0ff' },
      { main: '#8b46f5', rib: '#5e23ba', accent: '#ffcf2e', handle: '#5929b8', spec: '#c99eff' },
      { main: '#ff7f1f', rib: '#d95308', accent: '#ffdf38', handle: '#ff6200', spec: '#ffc166' },
      { main: '#ff4287', rib: '#c81d60', accent: '#43e0c6', handle: '#342254', spec: '#ff9ec2' },
      { main: '#16c99b', rib: '#0b9170', accent: '#ff6d1f', handle: '#283655', spec: '#80f5d4' },
      { main: '#ffbe1a', rib: '#d48d00', accent: '#8b46f5', handle: '#2a1f4d', spec: '#ffe78a' },
    ],
  },
  {
    id: 'neon',
    name: 'Neon Arcade',
    tagline: 'Electric cyan, magenta & lime',
    cost: 250,
    preview: ['#00e5ff', '#ff2bd6', '#b8ff2c'],
    palettes: [
      { main: '#00d8f5', rib: '#0093b8', accent: '#ff2bd6', handle: '#1b1636', spec: '#8ef5ff' },
      { main: '#ff2bd6', rib: '#b80098', accent: '#c6ff00', handle: '#22143d', spec: '#ff94eb' },
      { main: '#a8f519', rib: '#6ba800', accent: '#00d8f5', handle: '#1b2e1d', spec: '#dcff91' },
      { main: '#7b3dff', rib: '#4d14cc', accent: '#00ffc8', handle: '#1e103d', spec: '#c2a6ff' },
    ],
  },
  {
    id: 'pastel',
    name: 'Macaron Pop',
    tagline: 'Strawberry, mint & lavender',
    cost: 400,
    preview: ['#ff9bb3', '#8ee5c6', '#c8b6ff'],
    palettes: [
      { main: '#ff9bb3', rib: '#e06784', accent: '#fff3a1', handle: '#7a4f66', spec: '#ffd4df' },
      { main: '#8ee5c6', rib: '#4fb895', accent: '#ffb3c6', handle: '#366656', spec: '#c9f7e7' },
      { main: '#c8b6ff', rib: '#8f78db', accent: '#ffd6a5', handle: '#4b3e73', spec: '#e6deff' },
      { main: '#ffd6a5', rib: '#e0a563', accent: '#a0c4ff', handle: '#735334', spec: '#ffecd6' },
    ],
  },
  {
    id: 'royal',
    name: 'Royal Gold',
    tagline: 'Gilded gold, obsidian & emerald',
    cost: 550,
    preview: ['#f5b82e', '#2d3142', '#0fb981'],
    palettes: [
      { main: '#f5b82e', rib: '#b87f00', accent: '#2d3142', handle: '#2d3142', spec: '#ffe79e' },
      { main: '#2d3142', rib: '#151824', accent: '#f5b82e', handle: '#f5b82e', spec: '#6c738f' },
      { main: '#0fb981', rib: '#067d56', accent: '#ffd166', handle: '#14332a', spec: '#7af0c9' },
      { main: '#a82047', rib: '#6b0d29', accent: '#ffd166', handle: '#2a1621', spec: '#e37b97' },
    ],
  },
  {
    id: 'tropics',
    name: 'Sunset Tropics',
    tagline: 'Coral, mango & ocean teal',
    cost: 700,
    preview: ['#ff6b6b', '#ffa94d', '#22b8cf'],
    palettes: [
      { main: '#ff6b6b', rib: '#c94040', accent: '#ffe066', handle: '#4d2226', spec: '#ffb3b3' },
      { main: '#ffa94d', rib: '#cf7419', accent: '#22b8cf', handle: '#4d2e14', spec: '#ffd5a8' },
      { main: '#22b8cf', rib: '#0e7e91', accent: '#ff6b6b', handle: '#103c45', spec: '#8ee7f5' },
      { main: '#f06595', rib: '#b83564', accent: '#ffd43b', handle: '#4d1e32', spec: '#ffadc9' },
    ],
  },
];

export function getSkinById(id: string): LuggageSkin {
  return LUGGAGE_SKINS.find((s) => s.id === id) ?? LUGGAGE_SKINS[0];
}
