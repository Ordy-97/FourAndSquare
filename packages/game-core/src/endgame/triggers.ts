import type { PlayerId } from '../grid/index.js';
import type { LevelConfig } from '../config/index.js';
import { FAT_SQUARES_TO_WIN } from '../config/index.js';
import { isSquareMatchingShape } from '../squares/index.js';
import { getGoldDots, computeCapturedGold } from '../modifiers/index.js';
import type { GameEndResult } from './types.js';
import { resolveWinnerFromParams } from './winnerResolver.js';
import type { EvaluateGameOverParams } from './evaluator.js';

function hasCustomWinObjective(config: LevelConfig): boolean {
  const objType = config.objective?.type;
  return (
    objType === 'capture' ||
    objType === 'shape' ||
    objType === 'doubleSquare' ||
    Boolean(config.capture || config.shape || config.doubleSquare)
  );
}

export function checkFatTrigger(
  scores: Readonly<Record<PlayerId, number>>,
  config: LevelConfig,
): GameEndResult | null {
  const isFat = config.mode === 'fat' || config.victoryCondition === 'fat';
  if (!isFat) return null;
  const target = config.totalPoint > 0 ? config.totalPoint : FAT_SQUARES_TO_WIN;
  if (scores.player1 >= target || scores.player2 >= target) {
    const isVictory = scores.player1 >= target;
    return {
      isGameOver: true,
      reason: 'fatReached',
      winner: isVictory ? 'player1' : 'player2',
      isVictory,
    };
  }
  return null;
}

export function checkSurviveTrigger(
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

export function checkScoreTrigger(
  scores: Readonly<Record<PlayerId, number>>,
  config: LevelConfig,
  movesCount: number,
): GameEndResult | null {
  const surviveResult = checkSurviveTrigger(scores, config, movesCount);
  if (surviveResult) return surviveResult;
  if (config.victoryCondition === 'noConcede' && scores.player2 > 0) {
    return { isGameOver: true, reason: 'opponentScored', winner: 'player2', isVictory: false };
  }
  if (hasCustomWinObjective(config) || config.totalPoint <= 0) return null;
  if (scores.player1 >= config.totalPoint) {
    return { isGameOver: true, reason: 'targetScoreReached', winner: 'player1', isVictory: true };
  }
  if (!config.only && scores.player2 >= config.totalPoint) {
    return { isGameOver: true, reason: 'targetScoreReached', winner: 'player2', isVictory: false };
  }
  return null;
}

export function checkLimitTrigger(params: EvaluateGameOverParams): GameEndResult | null {
  const { config, movesCount, elapsedMs } = params;
  if (config.coups !== undefined && config.coups > 0 && movesCount >= config.coups) {
    const { winner, isVictory } = resolveWinnerFromParams(params);
    return { isGameOver: true, reason: 'movesExhausted', winner, isVictory };
  }
  if (config.totalTime > 0 && elapsedMs !== undefined && elapsedMs >= config.totalTime * 1000) {
    const { winner, isVictory } = resolveWinnerFromParams(params);
    return { isGameOver: true, reason: 'timeExhausted', winner, isVictory };
  }
  return null;
}

export function checkCaptureTrigger(params: EvaluateGameOverParams): GameEndResult | null {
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

function getShapeTargetConfig(
  config: LevelConfig,
): { readonly shape: 'tilted' | 'size3'; readonly count: number } | null {
  if (config.objective?.type === 'shape') {
    return config.objective;
  }
  return config.shape ?? null;
}

function getDoubleSquareTarget(config: LevelConfig): number | null {
  if (config.objective?.type === 'doubleSquare') {
    return config.objective.count;
  }
  return config.doubleSquare?.count ?? null;
}

export function checkShapeTrigger(params: EvaluateGameOverParams): GameEndResult | null {
  const shapeConfig = getShapeTargetConfig(params.config);
  if (!shapeConfig) return null;
  const p1Squares = params.completedSquares.filter((s) => s.completedBy === 'player1');
  const p1Count = p1Squares.filter((s) => isSquareMatchingShape(s, shapeConfig.shape)).length;
  const totalPointReq = params.config.totalPoint > 0 ? params.config.totalPoint : shapeConfig.count;
  if (p1Count >= shapeConfig.count && params.scores.player1 >= totalPointReq) {
    return { isGameOver: true, reason: 'targetScoreReached', winner: 'player1', isVictory: true };
  }
  if (!params.config.only) {
    const p2Squares = params.completedSquares.filter((s) => s.completedBy === 'player2');
    const p2Count = p2Squares.filter((s) => isSquareMatchingShape(s, shapeConfig.shape)).length;
    if (p2Count >= shapeConfig.count && params.scores.player2 >= totalPointReq) {
      return {
        isGameOver: true,
        reason: 'targetScoreReached',
        winner: 'player2',
        isVictory: false,
      };
    }
  }
  return null;
}

export function checkDoubleSquareTrigger(params: EvaluateGameOverParams): GameEndResult | null {
  const target = getDoubleSquareTarget(params.config);
  if (target === null) return null;
  const p1Double = params.doubleSquareMoves?.player1 ?? 0;
  if (p1Double >= target) {
    return { isGameOver: true, reason: 'targetScoreReached', winner: 'player1', isVictory: true };
  }
  const p2Double = params.doubleSquareMoves?.player2 ?? 0;
  if (!params.config.only && p2Double >= target) {
    return { isGameOver: true, reason: 'targetScoreReached', winner: 'player2', isVictory: false };
  }
  return null;
}
