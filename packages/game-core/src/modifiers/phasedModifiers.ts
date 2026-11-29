import type { LevelConfig, BoardModifier } from '../config/index.js';
import type { Grid, Point } from '../grid/index.js';
import { getCell, pointsEqual } from '../grid/index.js';
import { getGoldDots } from './gold.js';

function isPointInList(pt: Point, list: readonly Point[]): boolean {
  return list.some((p) => pointsEqual(p, pt));
}

export function getActiveGoldDots(state: {
  config: LevelConfig;
  activeGoldDots?: readonly Point[];
}): readonly Point[] {
  if (state.activeGoldDots !== undefined) {
    return state.activeGoldDots;
  }
  return getGoldDots(state.config);
}

export function resolveInitialGoldDots(config: LevelConfig, grid: Grid): readonly Point[] {
  const result: Point[] = [];
  for (const mod of config.modifiers ?? []) {
    if (mod.type !== 'gold') continue;
    const startsAt = mod.startsAtTurn ?? 1;
    if (startsAt > 1) continue;

    if (mod.candidates && mod.candidates.length > 0) {
      const free = mod.candidates.filter((pt) => getCell(grid, pt) === 'empty');
      const limit = mod.count ?? free.length;
      result.push(...free.slice(0, limit));
    } else if (mod.dots) {
      result.push(...mod.dots);
    }
  }
  return Object.freeze(result);
}

function spawnCandidates(
  mod: BoardModifier & { type: 'gold' },
  grid: Grid,
  active: Point[],
  newGold: Point[],
): void {
  if (!mod.candidates || mod.candidates.length === 0) return;
  const alreadySpawned = mod.candidates.some((pt) => isPointInList(pt, active));
  if (alreadySpawned) return;

  const free = mod.candidates.filter((pt) => getCell(grid, pt) === 'empty');
  const limit = mod.count ?? free.length;
  for (const pt of free.slice(0, limit)) {
    active.push(pt);
    newGold.push(pt);
  }
}

function appendStaticGoldDots(dots: readonly Point[], active: Point[], newGold: Point[]): void {
  for (const pt of dots) {
    if (!isPointInList(pt, active)) {
      active.push(pt);
      newGold.push(pt);
    }
  }
}

export function updateGoldDotsAtTurn(
  config: LevelConfig,
  grid: Grid,
  currentGold: readonly Point[],
  currentTurn: number,
): { activeGoldDots: readonly Point[]; newGoldDots: readonly Point[] } {
  const active: Point[] = [...currentGold];
  const newGold: Point[] = [];

  for (const mod of config.modifiers ?? []) {
    if (mod.type !== 'gold' || currentTurn < (mod.startsAtTurn ?? 1)) continue;

    if (mod.candidates && mod.candidates.length > 0) {
      spawnCandidates(mod, grid, active, newGold);
    } else if (mod.dots) {
      appendStaticGoldDots(mod.dots, active, newGold);
    }
  }

  return {
    activeGoldDots: Object.freeze(active),
    newGoldDots: Object.freeze(newGold),
  };
}

export function computeLevelPhase(
  config: LevelConfig,
  currentTurn: number,
): { phaseNumber: number; totalPhases: number } | null {
  const phaseStarts = new Set<number>([1]);
  for (const mod of config.modifiers ?? []) {
    if (mod.startsAtTurn && mod.startsAtTurn > 1) {
      phaseStarts.add(mod.startsAtTurn);
    }
  }
  if (phaseStarts.size <= 1) return null;

  const sortedStarts = Array.from(phaseStarts).sort((a, b) => a - b);
  let phaseNumber = 1;
  for (let i = 0; i < sortedStarts.length; i += 1) {
    const startTurn = sortedStarts[i];
    if (startTurn !== undefined && currentTurn >= startTurn) {
      phaseNumber = i + 1;
    }
  }
  return { phaseNumber, totalPhases: sortedStarts.length };
}
