// Simplified world continent polygons [lon, lat] for crisp dotted-continent 3D globe.
// Rasterized once into a fast offscreen lookup mask with zero external assets.

export type Poly = Array<[number, number]>;

export const LAND_POLYS: Poly[] = [
  // North America
  [
    [-168, 66], [-162, 70], [-140, 70], [-125, 69], [-110, 68], [-94, 68],
    [-82, 63], [-78, 54], [-64, 59], [-55, 52], [-66, 44], [-71, 42],
    [-76, 36], [-81, 25], [-84, 30], [-90, 29], [-97, 26], [-96, 19],
    [-88, 21], [-86, 14], [-82, 9], [-78, 8], [-82, 8], [-88, 13],
    [-95, 16], [-105, 20], [-110, 28], [-117, 32], [-124, 41], [-126, 50],
    [-135, 56], [-145, 60], [-156, 57], [-166, 60],
  ],
  // Greenland
  [
    [-55, 60], [-42, 60], [-22, 70], [-18, 81], [-45, 83], [-62, 79], [-56, 69],
  ],
  // Iceland
  [
    [-24, 64], [-18, 66], [-13, 65], [-16, 63], [-23, 63],
  ],
  // Cuba / Caribbean hint
  [[-85, 22], [-74, 20], [-76, 19], [-84, 21]],
  // South America
  [
    [-79, 9], [-72, 12], [-61, 10], [-50, 2], [-35, -6], [-38, -14],
    [-42, -23], [-52, -33], [-62, -40], [-67, -53], [-73, -55], [-75, -45],
    [-71, -30], [-71, -18], [-81, -5], [-78, 2],
  ],
  // Europe (including Iberia, Italy, Scandinavia, Balkans)
  [
    [-10, 37], [-9, 43], [-2, 43], [-5, 48], [2, 51], [8, 54], [10, 58],
    [5, 61], [10, 64], [18, 69], [28, 71], [33, 69], [40, 66], [42, 55],
    [40, 46], [30, 46], [28, 41], [23, 37], [19, 40], [16, 45], [14, 41],
    [16, 38], [12, 41], [7, 44], [3, 42], [-2, 37], [-6, 36],
  ],
  // UK & Ireland
  [[-6, 50], [2, 51], [1, 56], [-3, 59], [-6, 57], [-5, 52]],
  [[-10, 52], [-6, 52], [-6, 55], [-10, 54]],
  // Africa
  [
    [-17, 15], [-15, 25], [-10, 32], [-5, 36], [10, 37], [12, 33], [24, 32],
    [33, 31], [38, 22], [43, 12], [51, 11], [44, 0], [40, -10], [36, -24],
    [28, -33], [18, -34], [14, -22], [11, -10], [9, 4], [1, 6], [-8, 5], [-14, 10],
  ],
  // Madagascar
  [[44, -25], [47, -25], [50, -13], [48, -13], [44, -20]],
  // Asia (main landmass including Arabia, India, SE Asia, Russia)
  [
    [28, 41], [35, 37], [36, 32], [42, 13], [53, 16], [59, 22], [50, 29],
    [55, 26], [67, 25], [72, 18], [77, 8], [80, 15], [88, 22], [93, 21],
    [98, 13], [103, 2], [105, 10], [109, 13], [107, 21], [116, 22], [122, 31],
    [120, 37], [126, 36], [129, 39], [134, 44], [142, 54], [156, 52], [163, 60],
    [176, 65], [160, 70], [132, 73], [102, 76], [70, 72], [50, 69], [40, 66],
    [42, 55], [40, 46], [30, 46],
  ],
  // Sri Lanka
  [[79, 6], [82, 6], [81, 9], [79, 8]],
  // Japan
  [[130, 31], [134, 34], [139, 36], [142, 41], [145, 44], [141, 45], [138, 39], [132, 35]],
  // Philippines
  [[120, 14], [123, 14], [126, 7], [123, 7], [120, 10]],
  // Borneo / Sumatra / Java hints
  [[109, 1], [115, 5], [118, 1], [115, -3], [110, -2]],
  [[96, 5], [101, 0], [105, -5], [103, -6], [95, 3]],
  [[106, -6], [115, -8], [115, -9], [106, -7]],
  // New Guinea
  [[132, -2], [141, -3], [150, -9], [145, -10], [136, -5]],
  // Australia
  [
    [114, -22], [122, -17], [131, -12], [136, -12], [141, -16], [145, -15],
    [153, -27], [150, -37], [140, -38], [131, -32], [123, -34], [115, -34], [113, -26],
  ],
  // Tasmania
  [[145, -41], [148, -41], [147, -43], [145, -43]],
  // New Zealand
  [[172, -35], [176, -38], [174, -41], [172, -39]],
  [[167, -46], [170, -44], [173, -41], [171, -43], [168, -45]],
  // Antarctica hint at bottom pole
  [[-180, -72], [-120, -73], [-60, -70], [0, -71], [60, -68], [120, -67], [180, -72], [180, -90], [-180, -90]],
];

let cachedLandMask: Uint8Array | null = null;
const MASK_W = 360;
const MASK_H = 180;

function getLandMask(): Uint8Array {
  if (cachedLandMask) return cachedLandMask;
  const canvas = document.createElement('canvas');
  canvas.width = MASK_W;
  canvas.height = MASK_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new Uint8Array(MASK_W * MASK_H);

  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, MASK_W, MASK_H);
  ctx.fillStyle = '#fff';

  for (const poly of LAND_POLYS) {
    ctx.beginPath();
    poly.forEach(([lon, lat], i) => {
      const x = ((lon + 180) / 360) * MASK_W;
      const y = ((90 - lat) / 180) * MASK_H;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fill();
  }

  const img = ctx.getImageData(0, 0, MASK_W, MASK_H).data;
  const mask = new Uint8Array(MASK_W * MASK_H);
  for (let i = 0; i < MASK_W * MASK_H; i++) {
    mask[i] = img[i * 4] > 120 ? 1 : 0;
  }
  cachedLandMask = mask;
  return mask;
}

export function isLand(lat: number, lon: number): boolean {
  const mask = getLandMask();
  const x = Math.max(0, Math.min(MASK_W - 1, Math.floor(((lon + 180) / 360) * MASK_W)));
  const y = Math.max(0, Math.min(MASK_H - 1, Math.floor(((90 - lat) / 180) * MASK_H)));
  return mask[y * MASK_W + x] === 1;
}

export function generateLandDots(radius: number, sampleCount = 4200): Float32Array {
  const golden = Math.PI * (3 - Math.sqrt(5));
  const points: number[] = [];

  for (let i = 0; i < sampleCount; i++) {
    const y = 1 - (i / (sampleCount - 1)) * 2;
    const lat = Math.asin(y) * (180 / Math.PI);
    const theta = golden * i;
    const lon = ((((theta * 180) / Math.PI) + 180) % 360 + 360) % 360 - 180;

    if (!isLand(lat, lon)) continue;
    const pos = latLonToVec3Array(lat, lon, radius);
    points.push(pos[0], pos[1], pos[2]);
  }
  return new Float32Array(points);
}

export function latLonToVec3Array(lat: number, lon: number, radius: number): [number, number, number] {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return [x, y, z];
}
