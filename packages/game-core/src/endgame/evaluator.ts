import type { Grid, PlayerId, Point } from '../grid/index.js';
import type { LevelConfig } from '../config/index.js';
import { FAT_SQUARES_TO_WIN } from '../config/index.js';
import type { Square } from '../squares/index.js';
import { getGoldDots, computeCapturedGold } from '../modifiers/index.js';
import type { GameEndReason, GameEndResult } from './types.js';
import { canAnyPlayerFormSquare } from './potentialSquares.js';
import { resolveWinner } from './winnerResolver.js';

export interface EvaluateGameOverParams {
  readonly grid: Grid;
  readonly scores: Readonly<Record<PlayerId, number>>;
  readonly movesCount: number;
  readonly completedSquares: readonly Square[];
  readonly config: LevelConfig;
  readonly elapsedMs?: number;
  readonly capturedGold?: Readonly<Record<PlayerId, readonly Point[]>>;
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

function checkFatTrigger(
  scores: Readonly<Record<PlayerId, number>>,
  config: LevelConfig,
): GameEndResult | null {
  const isFat = config.mode === 'fat' || config.victoryCondition === 'fat';
  if (!isFat) return null;
  if (scores.player1 >= FAT_SQUARES_TO_WIN || scores.player2 >= FAT_SQUARES_TO_WIN) {
    const isVictory = scores.player1 >= FAT_SQUARES_TO_WIN;
    return {
      isGameOver: true,
      reason: 'fatReached',
      winner: isVictory ? 'player1' : 'player2',
      isVictory,
    };
  }
  return null;
}

function checkSurviveTrigger(
  scores: Readonly<Record<PlayerId, number>>,
  config: LevelConfig,
  movesCount: number,
): GameEndResult | null {
  const isSurvive = config.victoryCondition === 'survive' || config.objective?.type === 'survive';
  if (!isSurvive) return null;
  if (scores.player2 > 0) {
    return { isGameOver: true, reason: 'opponentScored', winner: 'player2', isVictory: false };
  }
  const target =
    config.objective?.type === 'survive' ? config.objective.turns : (config.coups ?? 0);
  if (target > 0 && movesCount >= target) {
    return { isGameOver: true, reason: 'targetScoreReached', winner: 'player1', isVictory: true };
  }
  return null;
}

function checkScoreTrigger(
  scores: Readonly<Record<PlayerId, number>>,
  config: LevelConfig,
  movesCount: number,
): GameEndResult | null {
  const surviveResult = checkSurviveTrigger(scores, config, movesCount);
  if (surviveResult) return surviveResult;
  if (config.victoryCondition === 'noConcede' && scores.player2 > 0) {
    return { isGameOver: true, reason: 'opponentScored', winner: 'player2', isVictory: false };
  }
  if (config.totalPoint <= 0) return null;
  if (scores.player1 >= config.totalPoint) {
    return { isGameOver: true, reason: 'targetScoreReached', winner: 'player1', isVictory: true };
  }
  if (!config.only && scores.player2 >= config.totalPoint) {
    return { isGameOver: true, reason: 'targetScoreReached', winner: 'player2', isVictory: false };
  }
  return null;
}

function checkLimitTrigger(params: EvaluateGameOverParams): GameEndResult | null {
  const { scores, config, movesCount, elapsedMs, grid, completedSquares } = params;
  if (config.coups !== undefined && config.coups > 0 && movesCount >= config.coups) {
    const { winner, isVictory } = resolveWinner(scores, config, grid, completedSquares);
    return { isGameOver: true, reason: 'movesExhausted', winner, isVictory };
  }
  if (config.totalTime > 0 && elapsedMs !== undefined && elapsedMs >= config.totalTime * 1000) {
    const { winner, isVictory } = resolveWinner(scores, config, grid, completedSquares);
    return { isGameOver: true, reason: 'timeExhausted', winner, isVictory };
  }
  return null;
}

function checkCaptureTrigger(params: EvaluateGameOverParams): GameEndResult | null {
  const target =
    params.config.objective?.type === 'capture'
      ? params.config.objective.goldCount
      : (params.config.capture?.goldCount ?? null);
  if (target === null) return null;
  const goldDots = getGoldDots(params.config);
  const captured = params.capturedGold ?? computeCapturedGold(params.completedSquares, goldDots);
  if (captured.player1.length >= target) {
    return { isGameOver: true, reason: 'targetScoreReached', winner: 'player1', isVictory: true };
  }
  if (!params.config.only && captured.player2.length >= target) {
    return { isGameOver: true, reason: 'targetScoreReached', winner: 'player2', isVictory: false };
  }
  return null;
}

function checkEarlyTriggers(params: EvaluateGameOverParams): GameEndResult | null {
  return (
    checkFatTrigger(params.scores, params.config) ??
    checkCaptureTrigger(params) ??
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
