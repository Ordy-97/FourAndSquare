import type { Grid, PlayerId } from '../grid/index.js';
import { createPoint, getCell, setCell } from '../grid/index.js';
import type { LevelConfig } from '../config/index.js';
import type { Square } from '../squares/index.js';
import { detectNewSquares, isSquareMatchingShape, isTiltedAllowed } from '../squares/index.js';
import { getGoldDots, computeCapturedGold } from '../modifiers/index.js';
import type { EvaluateGameOverParams } from './evaluator.js';

function hasImmediateOpponentThreat(
  grid: Grid,
  completedSquares: readonly Square[],
  config: LevelConfig,
): boolean {
  const allowTilted = isTiltedAllowed(config);
  for (let r = 0; r < grid.nbRow; r += 1) {
    for (let c = 0; c < grid.nbCol; c += 1) {
      const pt = createPoint(r, c);
      if (getCell(grid, pt) !== 'empty') continue;
      const nextGrid = setCell(grid, pt, 'player2');
      const created = detectNewSquares(nextGrid, pt, 'player2', {
        existingSquares: completedSquares,
        pointToHit: config.pointToHit ?? undefined,
        allowTilted,
        squareSizes: config.squareSizes,
      });
      if (created.some((sq) => sq.counted !== false)) return true;
    }
  }
  return false;
}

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
  const opponentCanScore = grid
    ? hasImmediateOpponentThreat(grid, completedSquares ?? [], config)
    : false;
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
  scores: Readonly<Record<PlayerId, number>>,
  config: LevelConfig,
  completedSquares?: readonly Square[],
): { winner: PlayerId | null; isVictory: boolean } | null {
  const shapeConfig = config.objective?.type === 'shape' ? config.objective : config.shape;
  if (!shapeConfig || !config.only) return null;
  const p1Squares = (completedSquares ?? []).filter((s) => s.completedBy === 'player1');
  const p1Count = p1Squares.filter((s) => isSquareMatchingShape(s, shapeConfig.shape)).length;
  const totalReq = config.totalPoint > 0 ? config.totalPoint : shapeConfig.count;
  const isVictory = p1Count >= shapeConfig.count && scores.player1 >= totalReq;
  return { winner: isVictory ? 'player1' : null, isVictory };
}

function getDoubleSquareTargetCount(config: LevelConfig): number | null {
  if (config.objective?.type === 'doubleSquare') return config.objective.count;
  return config.doubleSquare?.count ?? null;
}

function resolveDoubleSquareWinner(
  config: LevelConfig,
  doubleSquareMoves?: Readonly<Record<PlayerId, number>>,
): { winner: PlayerId | 'draw' | null; isVictory: boolean } | null {
  const target = getDoubleSquareTargetCount(config);
  if (target === null) return null;
  if ((doubleSquareMoves?.player1 ?? 0) >= target) {
    return { winner: 'player1', isVictory: true };
  }
  if (!config.only && (doubleSquareMoves?.player2 ?? 0) >= target) {
    return { winner: 'player2', isVictory: false };
  }
  return { winner: null, isVictory: false };
}

export function resolveWinnerFromParams(params: EvaluateGameOverParams): {
  winner: PlayerId | 'draw' | null;
  isVictory: boolean;
} {
  const doubleWinner = resolveDoubleSquareWinner(params.config, params.doubleSquareMoves);
  if (doubleWinner) return doubleWinner;
  return resolveWinner(params.scores, params.config, params.grid, params.completedSquares);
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
  const soloShape = resolveSoloShapeWinner(scores, config, completedSquares);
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
