import type { Grid, PlayerId, Point } from '../grid/index.js';
import type { LevelConfig } from '../config/index.js';
import type { Square } from '../squares/index.js';
import type { GameEndReason, GameEndResult } from './types.js';
import { canAnyPlayerFormSquare } from './potentialSquares.js';
import { resolveWinner } from './winnerResolver.js';
import {
  checkCaptureTrigger,
  checkDoubleSquareTrigger,
  checkFatTrigger,
  checkLimitTrigger,
  checkScoreTrigger,
  checkShapeTrigger,
} from './triggers.js';

export interface EvaluateGameOverParams {
  readonly grid: Grid;
  readonly scores: Readonly<Record<PlayerId, number>>;
  readonly movesCount: number;
  readonly completedSquares: readonly Square[];
  readonly config: LevelConfig;
  readonly elapsedMs?: number;
  readonly capturedGold?: Readonly<Record<PlayerId, readonly Point[]>>;
  readonly doubleSquareMoves?: Readonly<Record<PlayerId, number>>;
}

export function isGridFull(grid: Grid): boolean {
  for (let r = 0; r < grid.nbRow; r += 1) {
    const row = grid.cells[r];
    if (row && row.some((cell) => cell === 'empty')) {
      return false;
    }
  }
  return true;
}

function checkEarlyTriggers(params: EvaluateGameOverParams): GameEndResult | null {
  return (
    checkFatTrigger(params.scores, params.config) ??
    checkCaptureTrigger(params) ??
    checkShapeTrigger(params) ??
    checkDoubleSquareTrigger(params) ??
    checkScoreTrigger(params.scores, params.config, params.movesCount) ??
    checkLimitTrigger(params)
  );
}

export function evaluateGameOver(params: EvaluateGameOverParams): GameEndResult {
  const earlyResult = checkEarlyTriggers(params);
  if (earlyResult) return earlyResult;
  let reason: GameEndReason | undefined;
  if (isGridFull(params.grid)) {
    reason = 'gridFull';
  } else if (
    !canAnyPlayerFormSquare(
      params.grid,
      params.config.only,
      params.completedSquares,
      params.config.pointToHit,
    )
  ) {
    reason = 'noPotentialSquares';
  }
  if (!reason) return { isGameOver: false };
  const { winner, isVictory } = resolveWinner(
    params.scores,
    params.config,
    params.grid,
    params.completedSquares,
  );
  return { isGameOver: true, reason, winner, isVictory };
}
