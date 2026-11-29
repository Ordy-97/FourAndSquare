import type { Grid, PlayerId } from '../grid/index.js';
import type { LevelConfig } from '../config/index.js';
import type { Square } from '../squares/index.js';
import { isSquareMatchingShape } from '../squares/index.js';
import { getGoldDots, computeCapturedGold } from '../modifiers/index.js';
import { hasPotentialSquares } from './potentialSquares.js';

function resolveWinnerNoConcede(
  scores: Readonly<Record<PlayerId, number>>,
  config: LevelConfig,
  grid?: Grid,
  completedSquares?: readonly Square[],
): { winner: PlayerId | 'draw' | null; isVictory: boolean } {
  if (scores.player2 > 0) {
    return { winner: 'player2', isVictory: false };
  }
  if (config.victoryCondition === 'survive' || config.objective?.type === 'survive') {
    return { winner: 'player1', isVictory: true };
  }
  if (config.totalPoint > 0) {
    const isVictory = scores.player1 >= config.totalPoint;
    return { winner: isVictory ? 'player1' : null, isVictory };
  }
  const opponentCanScore =
    grid && hasPotentialSquares(grid, 'player2', completedSquares ?? [], config.pointToHit);
  const isVictory = !opponentCanScore;
  return { winner: isVictory ? 'player1' : 'player2', isVictory };
}

function resolveWinnerCapture(
  config: LevelConfig,
  completedSquares?: readonly Square[],
): { winner: PlayerId | 'draw' | null; isVictory: boolean } {
  const goldDots = getGoldDots(config);
  const captured = computeCapturedGold(completedSquares ?? [], goldDots);
  const p1 = captured.player1.length;
  const p2 = captured.player2.length;
  if (p1 > p2) return { winner: 'player1', isVictory: true };
  if (p2 > p1) return { winner: 'player2', isVictory: false };
  return { winner: 'draw', isVictory: false };
}

function isSurviveOrNoConcede(config: LevelConfig): boolean {
  return (
    config.victoryCondition === 'noConcede' ||
    config.victoryCondition === 'survive' ||
    config.objective?.type === 'survive'
  );
}

function resolveStandardDuel(scores: Readonly<Record<PlayerId, number>>): {
  winner: PlayerId | 'draw' | null;
  isVictory: boolean;
} {
  if (scores.player1 > scores.player2) return { winner: 'player1', isVictory: true };
  if (scores.player2 > scores.player1) return { winner: 'player2', isVictory: false };
  return { winner: 'draw', isVictory: false };
}

function resolveSoloShapeWinner(
  config: LevelConfig,
  completedSquares?: readonly Square[],
): { winner: PlayerId | null; isVictory: boolean } | null {
  const shapeConfig = config.objective?.type === 'shape' ? config.objective : config.shape;
  if (!shapeConfig || !config.only) return null;
  const p1Squares = (completedSquares ?? []).filter((s) => s.completedBy === 'player1');
  const p1Count = p1Squares.filter((s) => isSquareMatchingShape(s, shapeConfig.shape)).length;
  const isVictory = p1Count >= shapeConfig.count;
  return { winner: isVictory ? 'player1' : null, isVictory };
}

export function resolveWinner(
  scores: Readonly<Record<PlayerId, number>>,
  config: LevelConfig,
  grid?: Grid,
  completedSquares?: readonly Square[],
): { winner: PlayerId | 'draw' | null; isVictory: boolean } {
  if (config.objective?.type === 'capture' || Boolean(config.capture)) {
    return resolveWinnerCapture(config, completedSquares);
  }
  const soloShape = resolveSoloShapeWinner(config, completedSquares);
  if (soloShape) return soloShape;
  if (isSurviveOrNoConcede(config)) {
    return resolveWinnerNoConcede(scores, config, grid, completedSquares);
  }
  if (config.only) {
    const isVictory =
      config.totalPoint > 0 ? scores.player1 >= config.totalPoint : scores.player1 > 0;
    return { winner: isVictory ? 'player1' : null, isVictory };
  }
  return resolveStandardDuel(scores);
}
