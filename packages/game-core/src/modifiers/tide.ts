import type { LevelConfig, TideModifier } from '../config/index.js';
import type { Grid, PlayerId, Point } from '../grid/index.js';
import { createPoint, getCell, pointsEqual, setCell } from '../grid/index.js';

export interface SubmergedPlayerDot {
  readonly point: Point;
  readonly originalOwner: PlayerId;
}

export interface TideStatus {
  readonly everyTurns: number;
  readonly warnTurns: number;
  readonly maxTideLevel: number;
  readonly isMaxReached: boolean;
  readonly turnsUntilNext: number | null;
  readonly isWarning: boolean;
  readonly warningDots: readonly Point[];
}

export function getTideModifier(config: LevelConfig): TideModifier | null {
  for (const mod of config.modifiers ?? []) {
    if (mod.type === 'tide') {
      return mod;
    }
  }
  return null;
}

export function getMaxTideLevel(nbRow: number, nbCol: number): number {
  const minDim = Math.min(nbRow, nbCol);
  return Math.max(0, Math.floor((minDim - 3) / 2));
}

export function getCrownDots(nbRow: number, nbCol: number, depth: number): readonly Point[] {
  const maxR = nbRow - 1 - depth;
  const maxC = nbCol - 1 - depth;
  if (depth > maxR || depth > maxC) return [];
  const dots: Point[] = [];
  for (let r = depth; r <= maxR; r += 1) {
    for (let c = depth; c <= maxC; c += 1) {
      if (r === depth || r === maxR || c === depth || c === maxC) {
        dots.push(createPoint(r, c));
      }
    }
  }
  return Object.freeze(dots);
}

function buildInactiveTideStatus(
  everyTurns: number,
  warnTurns: number,
  maxTideLevel: number,
  isMaxReached: boolean,
): TideStatus {
  return {
    everyTurns,
    warnTurns,
    maxTideLevel,
    isMaxReached,
    turnsUntilNext: null,
    isWarning: false,
    warningDots: [],
  };
}

export function computeTideStatus(
  config: LevelConfig,
  tideTurnCount: number,
  tideLevel: number,
  currentTurn = 1,
): TideStatus | null {
  const mod = getTideModifier(config);
  if (!mod) return null;
  const { everyTurns, warnTurns = 1, startsAtTurn = 1 } = mod;
  const maxTideLevel = getMaxTideLevel(config.nbRow, config.nbCol);
  const isMaxReached = tideLevel >= maxTideLevel;

  if (currentTurn < startsAtTurn || isMaxReached) {
    return buildInactiveTideStatus(everyTurns, warnTurns, maxTideLevel, isMaxReached);
  }

  const targetTurn = (tideLevel + 1) * everyTurns;
  const turnsUntilNext = Math.max(0, targetTurn - tideTurnCount);
  const isWarning = turnsUntilNext <= warnTurns && turnsUntilNext > 0;
  const warningDots = isWarning ? getCrownDots(config.nbRow, config.nbCol, tideLevel) : [];

  return {
    everyTurns,
    warnTurns,
    maxTideLevel,
    isMaxReached: false,
    turnsUntilNext,
    isWarning,
    warningDots,
  };
}

export function extinguishCrown(
  grid: Grid,
  crownDots: readonly Point[],
): {
  nextGrid: Grid;
  newSubmergedPlayers: readonly SubmergedPlayerDot[];
} {
  let currentGrid = grid;
  const newSubmergedPlayers: SubmergedPlayerDot[] = [];
  for (const pt of crownDots) {
    const cell = getCell(currentGrid, pt);
    if (cell === 'player1' || cell === 'player2') {
      newSubmergedPlayers.push({ point: pt, originalOwner: cell });
    }
    currentGrid = setCell(currentGrid, pt, 'inactive');
  }
  return {
    nextGrid: currentGrid,
    newSubmergedPlayers: Object.freeze(newSubmergedPlayers),
  };
}

export function isDotSubmerged(dot: Point, submergedDots?: readonly Point[]): boolean {
  if (!submergedDots || submergedDots.length === 0) return false;
  return submergedDots.some((s) => pointsEqual(s, dot));
}
