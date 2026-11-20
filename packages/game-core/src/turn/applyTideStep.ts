import type { GameState } from './types.js';
import type { Grid, Point } from '../grid/index.js';
import {
  extinguishCrown,
  getCrownDots,
  getMaxTideLevel,
  getTideModifier,
  type SubmergedPlayerDot,
} from '../modifiers/index.js';

export interface TideStepResult {
  readonly grid: Grid;
  readonly tideTurnCount?: number;
  readonly tideLevel?: number;
  readonly submergedDots?: readonly Point[];
  readonly submergedPlayerDots?: readonly SubmergedPlayerDot[];
  readonly tideExtinguished: boolean;
}

function makeUnchangedResult(
  currentGrid: Grid,
  state: GameState,
  overrideTurns?: number,
): TideStepResult {
  const hasTide = Boolean(getTideModifier(state.config));
  return {
    grid: currentGrid,
    tideTurnCount: overrideTurns ?? (hasTide ? (state.tideTurnCount ?? 0) : state.tideTurnCount),
    tideLevel: hasTide ? (state.tideLevel ?? 0) : state.tideLevel,
    submergedDots: hasTide ? (state.submergedDots ?? []) : state.submergedDots,
    submergedPlayerDots: hasTide ? (state.submergedPlayerDots ?? []) : state.submergedPlayerDots,
    tideExtinguished: false,
  };
}

function performCrownExtinction(
  state: GameState,
  currentGrid: Grid,
  nextTurns: number,
): TideStepResult {
  const currentLevel = state.tideLevel ?? 0;
  const currentSubmerged = state.submergedDots ?? [];
  const currentPlayers = state.submergedPlayerDots ?? [];
  const crown = getCrownDots(state.config.nbRow, state.config.nbCol, currentLevel);
  const { nextGrid, newSubmergedPlayers } = extinguishCrown(currentGrid, crown);

  return {
    grid: nextGrid,
    tideTurnCount: nextTurns,
    tideLevel: currentLevel + 1,
    submergedDots: Object.freeze([...currentSubmerged, ...crown]),
    submergedPlayerDots: Object.freeze([...currentPlayers, ...newSubmergedPlayers]),
    tideExtinguished: true,
  };
}

export function resolveTideStep(
  state: GameState,
  currentGrid: Grid,
  extraTurn: boolean,
): TideStepResult {
  const mod = getTideModifier(state.config);
  if (!mod || extraTurn) {
    return makeUnchangedResult(currentGrid, state);
  }
  if (state.movesCount + 1 < (mod.startsAtTurn ?? 1)) {
    return makeUnchangedResult(currentGrid, state);
  }

  const currentTurns = state.tideTurnCount ?? 0;
  const currentLevel = state.tideLevel ?? 0;
  const nextTurns = currentTurns + 1;
  const maxLevel = getMaxTideLevel(state.config.nbRow, state.config.nbCol);
  const shouldExtinguish =
    currentLevel < maxLevel && nextTurns >= (currentLevel + 1) * mod.everyTurns;

  if (!shouldExtinguish) {
    return makeUnchangedResult(currentGrid, state, nextTurns);
  }

  return performCrownExtinction(state, currentGrid, nextTurns);
}
