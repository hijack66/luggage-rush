import { AIRPORTS } from '../airports';
import type { AirportStage, ShapeKind } from '../types';
import type { TerminalPerks } from './terminalData';

export type JamColorId = 'coral' | 'cobalt' | 'amber' | 'mint' | 'violet' | 'tangerine';

export interface JamColorSpec {
  id: JamColorId;
  label: string;
  fill: string;
  light: string;
  dark: string;
  text: string;
  shape: ShapeKind;
  sprites: string[];
}

export const JAM_COLORS: Record<JamColorId, JamColorSpec> = {
  coral: {
    id: 'coral',
    label: 'Red',
    fill: '#ef2c56',
    light: '#ff7a98',
    dark: '#b91c40',
    text: '#ffffff',
    shape: 'circle',
    sprites: ['s1_1', 's1_6', 's3_1', 's3_10'],
  },
  cobalt: {
    id: 'cobalt',
    label: 'Blue',
    fill: '#2b82f6',
    light: '#76b4ff',
    dark: '#1a54ba',
    text: '#ffffff',
    shape: 'triangle',
    sprites: ['s1_0', 's1_7', 's3_2', 's3_11'],
  },
  amber: {
    id: 'amber',
    label: 'Gold',
    fill: '#ffbf21',
    light: '#ffe485',
    dark: '#c48604',
    text: '#1b1f3e',
    shape: 'star',
    sprites: ['s1_2', 's1_8', 's3_3', 's3_12'],
  },
  mint: {
    id: 'mint',
    label: 'Mint',
    fill: '#20cba1',
    light: '#74ebd0',
    dark: '#118c6e',
    text: '#10243a',
    shape: 'square',
    sprites: ['s1_3', 's1_9', 's3_4', 's3_13'],
  },
  violet: {
    id: 'violet',
    label: 'Violet',
    fill: '#8a4df5',
    light: '#c39dff',
    dark: '#5c24c2',
    text: '#ffffff',
    shape: 'diamond',
    sprites: ['s1_5', 's1_11', 's3_0', 's3_15'],
  },
  tangerine: {
    id: 'tangerine',
    label: 'Orange',
    fill: '#ff7b29',
    light: '#ffb27d',
    dark: '#c44d06',
    text: '#ffffff',
    shape: 'hex',
    sprites: ['s1_12', 's1_14', 's3_9', 's3_17'],
  },
};

export const JAM_COLOR_ORDER: JamColorId[] = [
  'coral',
  'cobalt',
  'amber',
  'mint',
  'violet',
  'tangerine',
];

const BLOCKER_PROPS = ['prop_1', 'prop_3', 'prop_7', 'prop_10', 'prop_12'];

export interface JamBag {
  id: number;
  color: JamColorId;
  spriteId: string;
  mystery: boolean;
  chained: boolean;
  vip: boolean;
}

export type GridCell =
  | { kind: 'empty' }
  | { kind: 'blocker'; propId: string }
  | { kind: 'bag'; bag: JamBag };

export interface GateTrolley {
  uid: number;
  color: JamColorId;
  gateCode: string;
  cityName: string;
  bags: JamBag[]; // max 3
}

export interface PuzzleSnapshot {
  grid: GridCell[][];
  activeTrolleys: (GateTrolley | null)[];
  trolleyQueue: GateTrolley[];
  holdingTray: JamBag[];
  moves: number;
  trolleysCleared: number;
  vipBonusCoins: number;
  cafeBonusCoins: number;
  comboCount: number;
}

export interface PuzzleActionEvent {
  tappedBag?: JamBag;
  targetType?: 'trolley' | 'tray';
  targetTrolleySlot?: number;
  launchedTrolleySlots: number[];
  autoBoardedCount: number;
  revealedCells: string[];
  unchainedCells: string[];
  vipBonus: number;
  exitPath: [number, number][];
}

export interface PuzzleState {
  level: number;
  airport: AirportStage;
  isBoss: boolean;
  rows: number;
  cols: number;
  grid: GridCell[][];
  activeTrolleys: (GateTrolley | null)[]; // length 2
  trolleyQueue: GateTrolley[];
  holdingTray: JamBag[];
  maxTraySlots: number;
  rescueUsed: boolean;
  totalTrolleys: number;
  trolleysCleared: number;
  moves: number;
  boostersUsedCount: number;
  freeUndosLeft: number;
  freeMagnetReady: boolean;
  vipBonusCoins: number;
  cafeBonusCoins: number;
  comboCount: number;
  status: 'playing' | 'won' | 'jammed';
  undoStack: PuzzleSnapshot[];
  lastEvent: PuzzleActionEvent | null;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleInPlace<T>(arr: T[], rand: () => number): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function getAirportForPuzzleLevel(level: number): AirportStage {
  const idx = ((Math.max(1, level) - 1) % AIRPORTS.length);
  return AIRPORTS[idx];
}

export function cellKey(r: number, c: number): string {
  return `${r},${c}`;
}

/**
 * 4-directional BFS from top exit row (r = 0) through empty cells.
 * Returns map of cellKey -> shortest exit path (from bag cell up to row 0).
 */
export function computeReachableBagPaths(
  grid: GridCell[][],
): Map<string, [number, number][]> {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  const paths = new Map<string, [number, number][]>();
  const parent = new Map<string, [number, number] | null>();
  const queue: [number, number][] = [];

  for (let c = 0; c < cols; c++) {
    const cell = grid[0][c];
    const k = cellKey(0, c);
    if (cell.kind === 'bag') {
      paths.set(k, [[0, c]]);
    } else if (cell.kind === 'empty') {
      parent.set(k, null);
      queue.push([0, c]);
    }
  }

  const dirs: [number, number][] = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  let head = 0;
  while (head < queue.length) {
    const [r, c] = queue[head++];
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      const nk = cellKey(nr, nc);
      const ncell = grid[nr][nc];
      if (ncell.kind === 'empty') {
        if (!parent.has(nk)) {
          parent.set(nk, [r, c]);
          queue.push([nr, nc]);
        }
      } else if (ncell.kind === 'bag') {
        if (!paths.has(nk)) {
          // Reconstruct path from (nr, nc) -> (r, c) -> ... -> row 0
          const path: [number, number][] = [[nr, nc]];
          let cur: [number, number] | null = [r, c];
          while (cur) {
            path.push(cur);
            cur = parent.get(cellKey(cur[0], cur[1])) ?? null;
          }
          paths.set(nk, path);
        }
      }
    }
  }

  return paths;
}

/** Ensures every non-blocker cell has a path to row 0 (ignoring bags) so no isolated pockets exist */
function isBoardConnectedToExit(grid: GridCell[][]): boolean {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  const visited = new Set<string>();
  const q: [number, number][] = [];

  for (let c = 0; c < cols; c++) {
    if (grid[0][c].kind !== 'blocker') {
      visited.add(cellKey(0, c));
      q.push([0, c]);
    }
  }

  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];
  let head = 0;
  while (head < q.length) {
    const [r, c] = q[head++];
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      if (grid[nr][nc].kind === 'blocker') continue;
      const k = cellKey(nr, nc);
      if (!visited.has(k)) {
        visited.add(k);
        q.push([nr, nc]);
      }
    }
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c].kind !== 'blocker' && !visited.has(cellKey(r, c))) {
        return false;
      }
    }
  }
  return true;
}

interface LevelBlueprint {
  rows: number;
  cols: number;
  colorCount: number;
  numTrolleys: number;
  blockerCount: number;
  mysteryCount: number;
  chainedCount: number;
  vipCount: number;
  isBoss: boolean;
}

function getLevelBlueprint(level: number): LevelBlueprint {
  const isBoss = level > 0 && level % 5 === 0;
  if (level === 1) {
    return { rows: 4, cols: 5, colorCount: 3, numTrolleys: 5, blockerCount: 0, mysteryCount: 0, chainedCount: 0, vipCount: 1, isBoss: false };
  }
  if (level === 2) {
    return { rows: 4, cols: 5, colorCount: 3, numTrolleys: 6, blockerCount: 0, mysteryCount: 0, chainedCount: 0, vipCount: 1, isBoss: false };
  }
  if (level === 3) {
    return { rows: 5, cols: 5, colorCount: 4, numTrolleys: 7, blockerCount: 2, mysteryCount: 0, chainedCount: 0, vipCount: 1, isBoss: false };
  }
  if (level === 4) {
    return { rows: 5, cols: 5, colorCount: 4, numTrolleys: 7, blockerCount: 3, mysteryCount: 0, chainedCount: 0, vipCount: 2, isBoss: false };
  }
  if (level === 5) {
    return { rows: 5, cols: 6, colorCount: 4, numTrolleys: 8, blockerCount: 3, mysteryCount: 3, chainedCount: 0, vipCount: 3, isBoss: true };
  }
  if (level === 6) {
    return { rows: 5, cols: 6, colorCount: 4, numTrolleys: 8, blockerCount: 3, mysteryCount: 4, chainedCount: 0, vipCount: 2, isBoss: false };
  }
  if (level === 7) {
    return { rows: 5, cols: 6, colorCount: 5, numTrolleys: 8, blockerCount: 3, mysteryCount: 3, chainedCount: 2, vipCount: 2, isBoss: false };
  }
  if (level <= 11) {
    return {
      rows: 6,
      cols: 6,
      colorCount: 5,
      numTrolleys: isBoss ? 10 : 9,
      blockerCount: 4,
      mysteryCount: isBoss ? 5 : 4,
      chainedCount: isBoss ? 3 : 2,
      vipCount: isBoss ? 4 : 2,
      isBoss,
    };
  }
  return {
    rows: isBoss ? 7 : 6,
    cols: 6,
    colorCount: level >= 14 ? 6 : 5,
    numTrolleys: isBoss ? 12 : 10,
    blockerCount: isBoss ? 5 : 4,
    mysteryCount: isBoss ? 6 : 5,
    chainedCount: isBoss ? 4 : 3,
    vipCount: isBoss ? 4 : 3,
    isBoss,
  };
}

function getGateLabelsForAirport(airport: AirportStage): { code: string; city: string }[] {
  const fromBelts = airport.belts.map((b, idx) => ({
    code: `G${idx + 1}`,
    city: b.city,
  }));
  const fallback = [
    { code: 'G1', city: 'Istanbul' },
    { code: 'G2', city: 'Dubai' },
    { code: 'G3', city: 'Paris' },
    { code: 'G4', city: 'Tokyo' },
    { code: 'G5', city: 'London' },
    { code: 'G6', city: 'New York' },
  ];
  const merged = [...fromBelts];
  for (const fb of fallback) {
    if (merged.length >= 6) break;
    if (!merged.some((m) => m.city === fb.city)) {
      merged.push({ code: `G${merged.length + 1}`, city: fb.city });
    }
  }
  return merged;
}

function cloneGrid(grid: GridCell[][]): GridCell[][] {
  return grid.map((row) =>
    row.map((cell) => {
      if (cell.kind === 'bag') return { kind: 'bag', bag: { ...cell.bag } };
      return { ...cell };
    }),
  );
}

function cloneTrolleys(trolleys: (GateTrolley | null)[]): (GateTrolley | null)[] {
  return trolleys.map((t) => (t ? { ...t, bags: t.bags.map((b) => ({ ...b })) } : null));
}

function cloneTrolleyList(trolleys: GateTrolley[]): GateTrolley[] {
  return trolleys.map((t) => ({ ...t, bags: t.bags.map((b) => ({ ...b })) }));
}

export function generatePuzzleLevel(level: number, perks: TerminalPerks): PuzzleState {
  const rand = mulberry32(level * 7919 + 4219);
  const airport = getAirportForPuzzleLevel(level);
  const bp = getLevelBlueprint(level);

  // Build empty grid
  const grid: GridCell[][] = Array.from({ length: bp.rows }, () =>
    Array.from({ length: bp.cols }, () => ({ kind: 'empty' as const })),
  );

  // Place immovable airport prop blockers safely (never row 0, never isolating any cell)
  const blockerCandidates: [number, number][] = [];
  for (let r = 1; r < bp.rows; r++) {
    for (let c = 0; c < bp.cols; c++) {
      blockerCandidates.push([r, c]);
    }
  }
  shuffleInPlace(blockerCandidates, rand);
  let placedBlockers = 0;
  for (const [r, c] of blockerCandidates) {
    if (placedBlockers >= bp.blockerCount) break;
    const freeNonBlockerCells = bp.rows * bp.cols - placedBlockers - 1;
    if (freeNonBlockerCells < bp.numTrolleys * 3) break;
    const propId = BLOCKER_PROPS[placedBlockers % BLOCKER_PROPS.length];
    grid[r][c] = { kind: 'blocker', propId };
    if (isBoardConnectedToExit(grid)) {
      placedBlockers++;
    } else {
      grid[r][c] = { kind: 'empty' };
    }
  }

  // Pick bag coordinates (prefer compact lower/middle rows with open corridors near top on larger grids)
  const openCells: [number, number][] = [];
  for (let r = 0; r < bp.rows; r++) {
    for (let c = 0; c < bp.cols; c++) {
      if (grid[r][c].kind === 'empty') openCells.push([r, c]);
    }
  }

  const maxPossibleTrolleys = Math.floor(openCells.length / 3);
  const numTrolleys = Math.min(bp.numTrolleys, maxPossibleTrolleys);
  const totalBags = numTrolleys * 3;

  // Choose active palette colors
  const paletteOffset = (level - 1) % JAM_COLOR_ORDER.length;
  const activeColors: JamColorId[] = [];
  for (let i = 0; i < bp.colorCount; i++) {
    activeColors.push(JAM_COLOR_ORDER[(paletteOffset + i) % JAM_COLOR_ORDER.length]);
  }

  // Assign each trolley a color (balanced across active colors)
  const trolleyColors: JamColorId[] = [];
  for (let i = 0; i < numTrolleys; i++) {
    trolleyColors.push(activeColors[i % activeColors.length]);
  }
  shuffleInPlace(trolleyColors, rand);

  // Create bag list (exact 3 per trolley)
  const bagColors: JamColorId[] = [];
  for (const col of trolleyColors) {
    bagColors.push(col, col, col);
  }
  shuffleInPlace(bagColors, rand);

  // Select which cells get bags (always include row 0 cells so board looks full from front, leaving any spare empty slots as fun corridors)
  const row0Cells = openCells.filter(([r]) => r === 0);
  const deeperCells = openCells.filter(([r]) => r > 0);
  shuffleInPlace(row0Cells, rand);
  shuffleInPlace(deeperCells, rand);

  // Leave 0-2 nice corridor gaps in row 0 if grid has extra space
  const extraSpace = openCells.length - totalBags;
  const row0Gaps = Math.min(extraSpace, bp.cols >= 6 ? 2 : 1);
  const chosenRow0 = row0Cells.slice(row0Gaps);
  const chosenCells: [number, number][] = [
    ...chosenRow0,
    ...deeperCells,
    ...row0Cells.slice(0, row0Gaps),
  ].slice(0, totalBags);

  // Place bags onto chosen cells
  let nextBagId = 1;
  chosenCells.forEach(([r, c], idx) => {
    const color = bagColors[idx];
    const spec = JAM_COLORS[color];
    const spriteId = spec.sprites[Math.floor(rand() * spec.sprites.length)];
    grid[r][c] = {
      kind: 'bag',
      bag: {
        id: nextBagId++,
        color,
        spriteId,
        mystery: false,
        chained: false,
        vip: false,
      },
    };
  });

  // Compute initial reachability to decide where mystery & chained bags belong
  const initialReachable = computeReachableBagPaths(grid);

  // Mark deep non-reachable bags as Mystery "?" (then apply Security X-Ray auto-reveal perk!)
  const deepBagCoords = chosenCells.filter(([r, c]) => !initialReachable.has(cellKey(r, c)));
  shuffleInPlace(deepBagCoords, rand);
  const effectiveMysteryCount = Math.max(0, bp.mysteryCount - perks.autoRevealMystery);
  for (let i = 0; i < Math.min(effectiveMysteryCount, deepBagCoords.length); i++) {
    const [r, c] = deepBagCoords[i];
    const cell = grid[r][c];
    if (cell.kind === 'bag') cell.bag.mystery = true;
  }

  // Mark Chained bags (only bags that have at least 1 unchained orthogonal bag neighbor so they can ALWAYS be unlocked!)
  const chainCandidates = chosenCells.filter(([r]) => r > 0 && r < bp.rows);
  shuffleInPlace(chainCandidates, rand);
  let placedChains = 0;
  for (const [r, c] of chainCandidates) {
    if (placedChains >= bp.chainedCount) break;
    const cell = grid[r][c];
    if (cell.kind !== 'bag' || cell.bag.mystery) continue;
    const dirs = [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ];
    const hasUnchainedBagNeighbor = dirs.some(([dr, dc]) => {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= bp.rows || nc < 0 || nc >= bp.cols) return false;
      const n = grid[nr][nc];
      return n.kind === 'bag' && !n.bag.chained;
    });
    if (hasUnchainedBagNeighbor) {
      cell.bag.chained = true;
      placedChains++;
    }
  }

  // Mark VIP Gold bags (bonus coins!)
  const vipCandidates = [...chosenCells];
  shuffleInPlace(vipCandidates, rand);
  for (let i = 0; i < Math.min(bp.vipCount, vipCandidates.length); i++) {
    const [r, c] = vipCandidates[i];
    const cell = grid[r][c];
    if (cell.kind === 'bag' && !cell.bag.mystery) cell.bag.vip = true;
  }

  // Build smart peel-ordered Trolley Queue so early trolleys ALWAYS match accessible front bags!
  const simGrid = cloneGrid(grid);
  const remainingColorTriples = new Map<JamColorId, number>();
  for (const c of trolleyColors) {
    remainingColorTriples.set(c, (remainingColorTriples.get(c) ?? 0) + 1);
  }

  const orderedTrolleyColors: JamColorId[] = [];
  while (orderedTrolleyColors.length < numTrolleys) {
    const reach = computeReachableBagPaths(simGrid);
    const scoreByColor = new Map<JamColorId, number>();
    for (const [k] of reach) {
      const [rs, cs] = k.split(',').map(Number);
      const cell = simGrid[rs][cs];
      if (cell.kind === 'bag' && !cell.bag.chained) {
        if ((remainingColorTriples.get(cell.bag.color) ?? 0) > 0) {
          scoreByColor.set(cell.bag.color, (scoreByColor.get(cell.bag.color) ?? 0) + 1);
        }
      }
    }

    // Pick best reachable color (with slight randomness after trolley #1 for puzzle depth)
    const available = Array.from(remainingColorTriples.entries())
      .filter(([, cnt]) => cnt > 0)
      .map(([col]) => ({ col, score: scoreByColor.get(col) ?? 0 }))
      .sort((a, b) => b.score - a.score);

    const pickIdx =
      orderedTrolleyColors.length < 2 || available.length <= 1
        ? 0
        : rand() < 0.72
          ? 0
          : Math.min(1, available.length - 1);
    const chosenColor = available[pickIdx].col;
    orderedTrolleyColors.push(chosenColor);
    remainingColorTriples.set(chosenColor, (remainingColorTriples.get(chosenColor) ?? 1) - 1);

    // Peel up to 3 bags of chosenColor (preferring reachable / shallower rows) in simulation
    let peeled = 0;
    for (let pass = 0; pass < 2 && peeled < 3; pass++) {
      const rMap = computeReachableBagPaths(simGrid);
      for (let r = 0; r < bp.rows && peeled < 3; r++) {
        for (let c = 0; c < bp.cols && peeled < 3; c++) {
          const cell = simGrid[r][c];
          if (cell.kind !== 'bag' || cell.bag.color !== chosenColor) continue;
          if (pass === 0 && !rMap.has(cellKey(r, c))) continue;
          simGrid[r][c] = { kind: 'empty' };
          // Unchain orthogonal neighbors in sim
          for (const [dr, dc] of [
            [-1, 0],
            [1, 0],
            [0, -1],
            [0, 1],
          ]) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < bp.rows && nc >= 0 && nc < bp.cols) {
              const nb = simGrid[nr][nc];
              if (nb.kind === 'bag') nb.bag.chained = false;
            }
          }
          peeled++;
        }
      }
    }
  }

  // Convert ordered colors to GateTrolley objects with real destination city names
  const gateLabels = getGateLabelsForAirport(airport);
  const colorToGate = new Map<JamColorId, { code: string; city: string }>();
  activeColors.forEach((col, i) => {
    colorToGate.set(col, gateLabels[i % gateLabels.length]);
  });

  let nextTrolleyUid = 1;
  const allTrolleys: GateTrolley[] = orderedTrolleyColors.map((col) => {
    const g = colorToGate.get(col) ?? { code: 'G1', city: airport.city };
    return {
      uid: nextTrolleyUid++,
      color: col,
      gateCode: g.code,
      cityName: g.city,
      bags: [],
    };
  });

  const activeTrolleys: (GateTrolley | null)[] = [
    allTrolleys[0] ?? null,
    allTrolleys[1] ?? null,
  ];
  const trolleyQueue = allTrolleys.slice(2);

  const freeMagnetReady =
    perks.freeMagnetEveryN > 0 && level % perks.freeMagnetEveryN === 0;

  return {
    level,
    airport,
    isBoss: bp.isBoss,
    rows: bp.rows,
    cols: bp.cols,
    grid,
    activeTrolleys,
    trolleyQueue,
    holdingTray: [],
    maxTraySlots: perks.baseTraySlots,
    rescueUsed: false,
    totalTrolleys: allTrolleys.length,
    trolleysCleared: 0,
    moves: 0,
    boostersUsedCount: 0,
    freeUndosLeft: perks.freeUndosPerLevel,
    freeMagnetReady,
    vipBonusCoins: 0,
    cafeBonusCoins: 0,
    comboCount: 0,
    status: 'playing',
    undoStack: [],
    lastEvent: null,
  };
}

function takeSnapshot(state: PuzzleState): PuzzleSnapshot {
  return {
    grid: cloneGrid(state.grid),
    activeTrolleys: cloneTrolleys(state.activeTrolleys),
    trolleyQueue: cloneTrolleyList(state.trolleyQueue),
    holdingTray: state.holdingTray.map((b) => ({ ...b })),
    moves: state.moves,
    trolleysCleared: state.trolleysCleared,
    vipBonusCoins: state.vipBonusCoins,
    cafeBonusCoins: state.cafeBonusCoins,
    comboCount: state.comboCount,
  };
}

function resolveTrolleysAndStatus(
  state: PuzzleState,
  trolleyBonusCoins: number,
  event: PuzzleActionEvent,
): PuzzleState {
  const activeTrolleys = cloneTrolleys(state.activeTrolleys);
  const trolleyQueue = cloneTrolleyList(state.trolleyQueue);
  const holdingTray = state.holdingTray.map((b) => ({ ...b }));
  let trolleysCleared = state.trolleysCleared;
  let cafeBonusCoins = state.cafeBonusCoins;
  let comboCount = state.comboCount;

  let changed = true;
  while (changed) {
    changed = false;

    // 1. Launch any full (3/3) trolleys and roll in the next queued trolley
    for (let i = 0; i < activeTrolleys.length; i++) {
      const t = activeTrolleys[i];
      if (t && t.bags.length >= 3) {
        trolleysCleared += 1;
        cafeBonusCoins += trolleyBonusCoins;
        comboCount += 1;
        event.launchedTrolleySlots.push(i);
        activeTrolleys[i] = trolleyQueue.shift() ?? null;
        changed = true;
      }
    }

    // 2. Auto-board matching bags from the holding tray into active trolleys
    for (let i = 0; i < activeTrolleys.length; i++) {
      const t = activeTrolleys[i];
      if (!t || t.bags.length >= 3) continue;
      for (let idx = 0; idx < holdingTray.length; ) {
        if (t.bags.length >= 3) break;
        if (holdingTray[idx].color === t.color) {
          const [matched] = holdingTray.splice(idx, 1);
          t.bags.push(matched);
          event.autoBoardedCount += 1;
          changed = true;
        } else {
          idx++;
        }
      }
    }
  }

  // Reveal any newly reachable mystery bags automatically!
  const nextGrid = cloneGrid(state.grid);
  const reachable = computeReachableBagPaths(nextGrid);
  for (const [k] of reachable) {
    const [r, c] = k.split(',').map(Number);
    const cell = nextGrid[r][c];
    if (cell.kind === 'bag' && cell.bag.mystery) {
      cell.bag.mystery = false;
      event.revealedCells.push(k);
    }
  }

  // Check win condition: no bags left on grid and none in holding tray
  let remainingGridBags = 0;
  let hasDirectMatchingFreeBag = false;
  for (let r = 0; r < nextGrid.length; r++) {
    for (let c = 0; c < nextGrid[0].length; c++) {
      const cell = nextGrid[r][c];
      if (cell.kind === 'bag') {
        remainingGridBags++;
        if (
          !cell.bag.chained &&
          reachable.has(cellKey(r, c)) &&
          activeTrolleys.some((t) => t !== null && t.bags.length < 3 && t.color === cell.bag.color)
        ) {
          hasDirectMatchingFreeBag = true;
        }
      }
    }
  }

  let status: PuzzleState['status'] = 'playing';
  if (remainingGridBags === 0 && holdingTray.length === 0) {
    // Also flush any trailing partial trolley if somehow non-empty (won't happen since counts are /3)
    status = 'won';
  } else if (holdingTray.length >= state.maxTraySlots && !hasDirectMatchingFreeBag) {
    status = 'jammed';
  }

  return {
    ...state,
    grid: nextGrid,
    activeTrolleys,
    trolleyQueue,
    holdingTray,
    trolleysCleared,
    cafeBonusCoins,
    comboCount,
    status,
    lastEvent: event,
  };
}

export function tapGridBag(
  state: PuzzleState,
  r: number,
  c: number,
  trolleyBonusCoins: number,
): PuzzleState | null {
  if (state.status !== 'playing') return null;
  const cell = state.grid[r]?.[c];
  if (!cell || cell.kind !== 'bag') return null;
  if (cell.bag.chained) return null;

  const reachable = computeReachableBagPaths(state.grid);
  const path = reachable.get(cellKey(r, c));
  if (!path) return null;

  const bag: JamBag = { ...cell.bag, mystery: false };

  // Find matching active trolley with open space
  let matchingTrolleyIdx = -1;
  for (let i = 0; i < state.activeTrolleys.length; i++) {
    const t = state.activeTrolleys[i];
    if (t && t.color === bag.color && t.bags.length < 3) {
      matchingTrolleyIdx = i;
      break;
    }
  }

  // If no matching trolley and tray is full, disallow tap
  if (matchingTrolleyIdx === -1 && state.holdingTray.length >= state.maxTraySlots) {
    return null;
  }

  const snap = takeSnapshot(state);
  const nextGrid = cloneGrid(state.grid);
  nextGrid[r][c] = { kind: 'empty' };

  const event: PuzzleActionEvent = {
    tappedBag: bag,
    targetType: matchingTrolleyIdx >= 0 ? 'trolley' : 'tray',
    targetTrolleySlot: matchingTrolleyIdx >= 0 ? matchingTrolleyIdx : undefined,
    launchedTrolleySlots: [],
    autoBoardedCount: 0,
    revealedCells: [],
    unchainedCells: [],
    vipBonus: bag.vip ? 12 : 0,
    exitPath: path,
  };

  // Unchain and reveal orthogonal neighbors!
  for (const [dr, dc] of [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ]) {
    const nr = r + dr;
    const nc = c + dc;
    const nb = nextGrid[nr]?.[nc];
    if (nb && nb.kind === 'bag') {
      if (nb.bag.chained) {
        nb.bag.chained = false;
        event.unchainedCells.push(cellKey(nr, nc));
      }
      if (nb.bag.mystery) {
        nb.bag.mystery = false;
        event.revealedCells.push(cellKey(nr, nc));
      }
    }
  }

  const nextActiveTrolleys = cloneTrolleys(state.activeTrolleys);
  const nextTray = state.holdingTray.map((b) => ({ ...b }));

  if (matchingTrolleyIdx >= 0) {
    nextActiveTrolleys[matchingTrolleyIdx]!.bags.push(bag);
  } else {
    nextTray.push(bag);
  }

  const intermediate: PuzzleState = {
    ...state,
    grid: nextGrid,
    activeTrolleys: nextActiveTrolleys,
    holdingTray: nextTray,
    moves: state.moves + 1,
    vipBonusCoins: state.vipBonusCoins + (bag.vip ? 12 : 0),
    undoStack: [...state.undoStack.slice(-14), snap],
  };

  return resolveTrolleysAndStatus(intermediate, trolleyBonusCoins, event);
}

export function applyUndo(state: PuzzleState, useFree: boolean): PuzzleState | null {
  if (state.undoStack.length === 0) return null;
  const snap = state.undoStack[state.undoStack.length - 1];
  return {
    ...state,
    grid: cloneGrid(snap.grid),
    activeTrolleys: cloneTrolleys(snap.activeTrolleys),
    trolleyQueue: cloneTrolleyList(snap.trolleyQueue),
    holdingTray: snap.holdingTray.map((b) => ({ ...b })),
    moves: snap.moves,
    trolleysCleared: snap.trolleysCleared,
    vipBonusCoins: snap.vipBonusCoins,
    cafeBonusCoins: snap.cafeBonusCoins,
    comboCount: snap.comboCount,
    status: 'playing',
    freeUndosLeft: useFree ? Math.max(0, state.freeUndosLeft - 1) : state.freeUndosLeft,
    undoStack: state.undoStack.slice(0, -1),
    lastEvent: null,
  };
}

export function applyShuffleBay(state: PuzzleState): PuzzleState | null {
  if (state.status !== 'playing' && state.status !== 'jammed') return null;
  const bagPositions: [number, number][] = [];
  const bagColors: { color: JamColorId; spriteId: string }[] = [];

  for (let r = 0; r < state.rows; r++) {
    for (let c = 0; c < state.cols; c++) {
      const cell = state.grid[r][c];
      if (cell.kind === 'bag') {
        bagPositions.push([r, c]);
        bagColors.push({ color: cell.bag.color, spriteId: cell.bag.spriteId });
      }
    }
  }
  if (bagPositions.length < 2) return null;

  const rand = mulberry32(Date.now() ^ (state.moves * 997));
  shuffleInPlace(bagColors, rand);

  // Smart Shuffle: place at least 2 colors matching activeTrolleys onto reachable front cells!
  const reach = computeReachableBagPaths(state.grid);
  const reachablePosIndices = bagPositions
    .map(([r, c], i) => ({ r, c, i }))
    .filter(({ r, c }) => {
      const cell = state.grid[r][c];
      return reach.has(cellKey(r, c)) && cell.kind === 'bag' && !cell.bag.chained;
    });

  const wantedColors = state.activeTrolleys
    .filter((t): t is GateTrolley => t !== null)
    .map((t) => t.color);

  let placedFront = 0;
  for (const want of wantedColors) {
    for (let k = 0; k < 2 && placedFront < reachablePosIndices.length; k++) {
      const targetPosIdx = reachablePosIndices[placedFront].i;
      const foundColorIdx = bagColors.findIndex(
        (b, idx) => idx >= placedFront && b.color === want,
      );
      if (foundColorIdx !== -1) {
        [bagColors[targetPosIdx], bagColors[foundColorIdx]] = [
          bagColors[foundColorIdx],
          bagColors[targetPosIdx],
        ];
        placedFront++;
      }
    }
  }

  const nextGrid = cloneGrid(state.grid);
  bagPositions.forEach(([r, c], idx) => {
    const cell = nextGrid[r][c];
    if (cell.kind === 'bag') {
      cell.bag.color = bagColors[idx].color;
      cell.bag.spriteId = bagColors[idx].spriteId;
      cell.bag.mystery = false;
    }
  });

  const event: PuzzleActionEvent = {
    launchedTrolleySlots: [],
    autoBoardedCount: 0,
    revealedCells: [],
    unchainedCells: [],
    vipBonus: 0,
    exitPath: [],
  };

  return resolveTrolleysAndStatus(
    {
      ...state,
      grid: nextGrid,
      status: 'playing',
      boostersUsedCount: state.boostersUsedCount + 1,
    },
    0,
    event,
  );
}

/**
 * VIP Magnet: instantly pulls all needed matching bags for the first active Gate Trolley
 * (checking holdingTray first, then ANYWHERE on the grid — even blocked/chained!), launching it!
 */
export function applyVipMagnet(
  state: PuzzleState,
  trolleyBonusCoins: number,
  useFreeCharge: boolean,
): PuzzleState | null {
  const targetIdx = state.activeTrolleys.findIndex((t) => t !== null && t.bags.length < 3);
  if (targetIdx === -1) return null;

  const snap = takeSnapshot(state);
  const nextGrid = cloneGrid(state.grid);
  const nextActive = cloneTrolleys(state.activeTrolleys);
  const nextTray = state.holdingTray.map((b) => ({ ...b }));
  const target = nextActive[targetIdx]!;
  let vipBonus = 0;

  const event: PuzzleActionEvent = {
    targetType: 'trolley',
    targetTrolleySlot: targetIdx,
    launchedTrolleySlots: [],
    autoBoardedCount: 0,
    revealedCells: [],
    unchainedCells: [],
    vipBonus: 0,
    exitPath: [],
  };

  // Pull from tray first
  for (let i = 0; i < nextTray.length && target.bags.length < 3; ) {
    if (nextTray[i].color === target.color) {
      const [b] = nextTray.splice(i, 1);
      target.bags.push(b);
      if (b.vip) vipBonus += 12;
    } else {
      i++;
    }
  }

  // Pull remaining needed bags from anywhere on grid (preferring deeper/blocked ones!)
  for (let r = state.rows - 1; r >= 0 && target.bags.length < 3; r--) {
    for (let c = 0; c < state.cols && target.bags.length < 3; c++) {
      const cell = nextGrid[r][c];
      if (cell.kind === 'bag' && cell.bag.color === target.color) {
        const b = { ...cell.bag, mystery: false, chained: false };
        nextGrid[r][c] = { kind: 'empty' };
        target.bags.push(b);
        if (b.vip) vipBonus += 12;
        // Unchain neighbors of pulled bag too
        for (const [dr, dc] of [
          [-1, 0],
          [1, 0],
          [0, -1],
          [0, 1],
        ]) {
          const nb = nextGrid[r + dr]?.[c + dc];
          if (nb && nb.kind === 'bag' && nb.bag.chained) {
            nb.bag.chained = false;
            event.unchainedCells.push(cellKey(r + dr, c + dc));
          }
        }
      }
    }
  }

  event.vipBonus = vipBonus;

  return resolveTrolleysAndStatus(
    {
      ...state,
      grid: nextGrid,
      activeTrolleys: nextActive,
      holdingTray: nextTray,
      status: 'playing',
      boostersUsedCount: state.boostersUsedCount + (useFreeCharge ? 0 : 1),
      freeMagnetReady: useFreeCharge ? false : state.freeMagnetReady,
      vipBonusCoins: state.vipBonusCoins + vipBonus,
      undoStack: [...state.undoStack.slice(-14), snap],
    },
    trolleyBonusCoins,
    event,
  );
}

/** Rescue from Terminal Jam by adding +1 temporary holding tray slot! */
export function applyRescueSlot(state: PuzzleState): PuzzleState {
  return {
    ...state,
    maxTraySlots: state.maxTraySlots + 1,
    rescueUsed: true,
    status: 'playing',
  };
}

export interface PuzzleWinSummary {
  starsEarned: number; // 1..3
  coinsEarned: number;
  xpEarned: number;
  streakBonusCoins: number;
}

export function computePuzzleWinRewards(
  state: PuzzleState,
  perks: TerminalPerks,
  currentStreak: number,
): PuzzleWinSummary {
  const starsEarned =
    !state.rescueUsed && state.boostersUsedCount <= 1
      ? 3
      : !state.rescueUsed || state.boostersUsedCount <= 2
        ? 2
        : 1;

  const baseCoins = 32 + state.level * 4 + (state.isBoss ? 45 : 0);
  const streakBonusCoins = Math.min(50, currentStreak * 8);
  const rawCoins = baseCoins + state.vipBonusCoins + state.cafeBonusCoins + streakBonusCoins;
  const coinsEarned = Math.round(rawCoins * perks.coinMultiplier);
  const baseXp = 35 + state.level * 3 + (state.isBoss ? 40 : 0);
  const xpEarned = Math.round(baseXp * perks.xpMultiplier);

  return {
    starsEarned,
    coinsEarned,
    xpEarned,
    streakBonusCoins,
  };
}
