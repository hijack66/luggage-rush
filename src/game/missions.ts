import type { MissionKind, MissionSlot, RunTelemetry } from './types';

export interface RankStep {
  minXp: number;
  title: string;
}

export const DISPATCHER_RANKS: RankStep[] = [
  { minXp: 0, title: 'Trainee' },
  { minXp: 180, title: 'Belt Runner' },
  { minXp: 450, title: 'Gate Agent' },
  { minXp: 900, title: 'Ramp Lead' },
  { minXp: 1550, title: 'Shift Captain' },
  { minXp: 2400, title: 'Hub Chief' },
  { minXp: 3500, title: 'Global Dispatcher' },
  { minXp: 5000, title: 'World Director' },
];

export interface RankInfo {
  index: number;
  title: string;
  currentXp: number;
  nextXp: number;
  progress: number; // 0..1
  isMax: boolean;
}

export function getRankInfo(xp: number): RankInfo {
  const safeXp = Math.max(0, Math.floor(xp || 0));
  let index = 0;
  for (let i = 0; i < DISPATCHER_RANKS.length; i++) {
    if (safeXp >= DISPATCHER_RANKS[i].minXp) {
      index = i;
    }
  }
  const currentFloor = DISPATCHER_RANKS[index].minXp;
  const isMax = index >= DISPATCHER_RANKS.length - 1;
  if (isMax) {
    return {
      index,
      title: DISPATCHER_RANKS[index].title,
      currentXp: safeXp,
      nextXp: currentFloor,
      progress: 1,
      isMax: true,
    };
  }
  const nextXp = DISPATCHER_RANKS[index + 1].minXp;
  const span = Math.max(1, nextXp - currentFloor);
  return {
    index,
    title: DISPATCHER_RANKS[index].title,
    currentXp: safeXp,
    nextXp,
    progress: Math.max(0, Math.min(1, (safeXp - currentFloor) / span)),
    isMax: false,
  };
}

export function createInitialMissions(): MissionSlot[] {
  return [
    { id: 'm_init_1', kind: 'sort_bags', target: 12, progress: 0, reward: 45, claimed: false },
    { id: 'm_init_2', kind: 'pass_airport_items', target: 2, progress: 0, reward: 50, claimed: false },
    { id: 'm_init_3', kind: 'reach_chain', target: 5, progress: 0, reward: 55, claimed: false },
  ];
}

interface MissionTemplate {
  kind: MissionKind;
  targets: number[];
  rewards: number[];
}

const TEMPLATES: MissionTemplate[] = [
  { kind: 'sort_bags', targets: [16, 24], rewards: [50, 70] },
  { kind: 'pass_airport_items', targets: [3, 5], rewards: [55, 75] },
  { kind: 'reach_chain', targets: [6, 8], rewards: [60, 85] },
  { kind: 'sort_vip', targets: [2, 4], rewards: [60, 85] },
  { kind: 'trigger_fever', targets: [1], rewards: [65] },
  { kind: 'use_slowmo', targets: [1, 2], rewards: [55, 75] },
  { kind: 'perfect_clear', targets: [1], rewards: [90] },
];

export function generateNextMission(seed: number, existingKinds: MissionKind[]): MissionSlot {
  const candidates = TEMPLATES.filter((t) => !existingKinds.includes(t.kind));
  const pool = candidates.length > 0 ? candidates : TEMPLATES;
  const template = pool[Math.abs(seed) % pool.length];
  const tier = Math.abs(Math.floor(seed / 3)) % template.targets.length;
  return {
    id: `m_${seed}_${template.kind}`,
    kind: template.kind,
    target: template.targets[tier],
    progress: 0,
    reward: template.rewards[tier],
    claimed: false,
  };
}

export function applyRunTelemetryToMissions(
  missions: MissionSlot[],
  tel: RunTelemetry,
): MissionSlot[] {
  return missions.map((m) => {
    if (m.claimed) return m;
    let next = m.progress;
    switch (m.kind) {
      case 'sort_bags':
        next = m.progress + tel.sortedBags;
        break;
      case 'pass_airport_items':
        next = m.progress + tel.airportItemsPassed;
        break;
      case 'sort_vip':
        next = m.progress + tel.vipSorted;
        break;
      case 'reach_chain':
        next = Math.max(m.progress, tel.maxChain);
        break;
      case 'trigger_fever':
        next = m.progress + (tel.feverTriggered ? 1 : 0);
        break;
      case 'use_slowmo':
        next = m.progress + tel.slowMoUsed;
        break;
      case 'perfect_clear':
        next = m.progress + (tel.wonPerfect ? 1 : 0);
        break;
    }
    return {
      ...m,
      progress: Math.min(m.target, next),
    };
  });
}

export function getMissionTitle(m: MissionSlot): string {
  switch (m.kind) {
    case 'sort_bags':
      return `Sort ${m.target} bags to the right plane`;
    case 'pass_airport_items':
      return `Let ${m.target} airport items pass safely`;
    case 'reach_chain':
      return `Reach a ×${m.target} sorting chain`;
    case 'sort_vip':
      return `Sort ${m.target} VIP bags before timer ends`;
    case 'trigger_fever':
      return `Trigger FEVER 2× mode`;
    case 'use_slowmo':
      return `Activate Slow-Mo ${m.target} ${m.target === 1 ? 'time' : 'times'}`;
    case 'perfect_clear':
      return `Clear a shift with all 3 passes intact`;
  }
}
