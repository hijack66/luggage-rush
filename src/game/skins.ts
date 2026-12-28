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
  preview: string[];
  previewSprite: string;
  palettes: LuggagePaletteSwatch[];
}

export const LUGGAGE_SKINS: LuggageSkin[] = [
  {
    id: 'classic',
    name: 'Classic Vibrant',
    tagline: 'All 84 items from Sheets 1 & 3',
    cost: 0,
    preview: ['#8b46f5', '#3b7cff', '#ff7f1f'],
    previewSprite: './sprites/s1_0.webp',
    palettes: [
      { main: '#3b7cff', rib: '#1e50c9', accent: '#ff6d1f', handle: '#2f2559', spec: '#8dc0ff' },
      { main: '#8b46f5', rib: '#5e23ba', accent: '#ffcf2e', handle: '#5929b8', spec: '#c99eff' },
      { main: '#ff7f1f', rib: '#d95308', accent: '#ffdf38', handle: '#ff6200', spec: '#ffc166' },
      { main: '#ff4287', rib: '#c81d60', accent: '#43e0c6', handle: '#342254', spec: '#ff9ec2' },
      { main: '#16c99b', rib: '#0b9170', accent: '#ff6d1f', handle: '#283655', spec: '#80f5d4' },
    ],
  },
  {
    id: 'ocean',
    name: 'Ocean Blue',
    tagline: 'Navy, sky & aqua collection',
    cost: 250,
    preview: ['#1e3a8a', '#0ea5e9', '#14b8a6'],
    previewSprite: './sprites/s2_1.webp',
    palettes: [
      { main: '#1e3a8a', rib: '#172554', accent: '#f59e0b', handle: '#0f172a', spec: '#60a5fa' },
      { main: '#0ea5e9', rib: '#0284c7', accent: '#f59e0b', handle: '#0c4a6e', spec: '#7dd3fc' },
      { main: '#14b8a6', rib: '#0f766e', accent: '#38bdf8', handle: '#134e4a', spec: '#5eead4' },
    ],
  },
  {
    id: 'safari',
    name: 'Earth Safari',
    tagline: 'Cream, rust, olive & leather',
    cost: 400,
    preview: ['#f3e2c7', '#c85a2b', '#6d7545'],
    previewSprite: './sprites/s2_7.webp',
    palettes: [
      { main: '#f3e2c7', rib: '#d1b58e', accent: '#6e472b', handle: '#4a2e1a', spec: '#fff8ec' },
      { main: '#c85a2b', rib: '#943c18', accent: '#e0b068', handle: '#59230e', spec: '#eb966f' },
      { main: '#6d7545', rib: '#4d542e', accent: '#d9c29c', handle: '#2f331c', spec: '#9ea86c' },
    ],
  },
  {
    id: 'pastel',
    name: 'Pastel Candy',
    tagline: 'Mint, pink, lavender & lemon',
    cost: 550,
    preview: ['#7ee0d2', '#ff8fb8', '#b89af5'],
    previewSprite: './sprites/s2_33.webp',
    palettes: [
      { main: '#7ee0d2', rib: '#4eb8a9', accent: '#ff8fb8', handle: '#346962', spec: '#c4f7ef' },
      { main: '#ff8fb8', rib: '#d95d8b', accent: '#ffe169', handle: '#6e2d46', spec: '#ffcce0' },
      { main: '#b89af5', rib: '#8668c7', accent: '#7ee0d2', handle: '#42316b', spec: '#e0d1ff' },
    ],
  },
  {
    id: 'stealth',
    name: 'Stealth Dark',
    tagline: 'Charcoal, slate, olive & black-red',
    cost: 700,
    preview: ['#30303a', '#7c8499', '#ef2c56'],
    previewSprite: './sprites/s2_49.webp',
    palettes: [
      { main: '#30303a', rib: '#1d1d24', accent: '#ef2c56', handle: '#141418', spec: '#616175' },
      { main: '#7c8499', rib: '#535969', accent: '#30303a', handle: '#262933', spec: '#b1b8cc' },
      { main: '#4d543b', rib: '#333827', accent: '#ef2c56', handle: '#1f2217', spec: '#7a8260' },
    ],
  },
];

export function getSkinById(id: string): LuggageSkin {
  return LUGGAGE_SKINS.find((s) => s.id === id) ?? LUGGAGE_SKINS[0];
}
