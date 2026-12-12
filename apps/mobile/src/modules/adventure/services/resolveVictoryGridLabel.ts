import type { GameState, Point } from '@fourandsquare/game-core';
import { FAT_SQUARES_TO_WIN } from '@fourandsquare/game-core';
import type { AdventureLevel } from '../model/types.js';

export interface VictoryGridLabel {
  readonly key: string;
  readonly params?: Readonly<Record<string, number>>;
}

function resolveShapeGridLabel(config: AdventureLevel['config']): VictoryGridLabel | null {
  const shapeObj = config.objective?.type === 'shape' ? config.objective : config.shape;
  if (!shapeObj) return null;
  return {
    key:
      shapeObj.shape === 'tilted'
        ? 'adventure.play.victoryGrid.shapeTilted'
        : 'adventure.play.victoryGrid.shapeSize3',
  };
}

function resolveDoubleOrCaptureLabel(config: AdventureLevel['config']): VictoryGridLabel | null {
  if (config.objective?.type === 'doubleSquare' || config.doubleSquare) {
    return { key: 'adventure.play.victoryGrid.doubleSquare' };
  }
  const captureCount =
    config.objective?.type === 'capture' ? config.objective.goldCount : config.capture?.goldCount;
  return captureCount !== undefined
    ? { key: 'adventure.play.victoryGrid.capture', params: { count: captureCount } }
    : null;
}

function resolveSurviveGridLabel(config: AdventureLevel['config']): VictoryGridLabel | null {
  const surviveTurns =
    config.objective?.type === 'survive' ? config.objective.turns : config.survive?.turns;
  return surviveTurns !== undefined
    ? { key: 'adventure.play.victoryGrid.survive', params: { turns: surviveTurns } }
    : null;
}

function resolveCustomVictoryLabel(config: AdventureLevel['config']): VictoryGridLabel | null {
  return (
    resolveShapeGridLabel(config) ??
    resolveDoubleOrCaptureLabel(config) ??
    resolveSurviveGridLabel(config)
  );
}

function resolveModeVictoryLabel(
  config: AdventureLevel['config'],
  p1: number,
  p2: number,
): VictoryGridLabel | null {
  if (config.victoryCondition === 'noConcede') {
    return {
      key:
        config.totalPoint <= 0
          ? 'adventure.play.victoryGrid.noConcedeBlock'
          : 'adventure.play.victoryGrid.noConcede',
    };
  }
  if (config.victoryCondition === 'maxSquares') {
    return { key: 'adventure.play.victoryGrid.maxSquares', params: { p1, p2 } };
  }
  if (config.mode === 'fat' || config.victoryCondition === 'fat') {
    const target = config.totalPoint > 0 ? config.totalPoint : FAT_SQUARES_TO_WIN;
    return { key: 'adventure.play.victoryGrid.fat', params: { p1, target } };
  }
  if (config.totalTime > 0) return { key: 'adventure.play.victoryGrid.sprint' };
  return null;
}

function hasGoldScoring(config: AdventureLevel['config']): boolean {
  const isCapture = config.objective?.type === 'capture' || config.capture !== undefined;
  return !isCapture && (config.modifiers ?? []).some((m) => m.type === 'gold');
}

export function resolveVictoryGridLabel(
  level: AdventureLevel,
  gameState: GameState,
): VictoryGridLabel {
  const custom = resolveCustomVictoryLabel(level.config);
  if (custom) return custom;
  const p1 = gameState.scores.player1;
  const p2 = gameState.scores.player2;
  const byMode = resolveModeVictoryLabel(level.config, p1, p2);
  if (byMode) return byMode;
  const hasGold = hasGoldScoring(level.config);
  const target = level.config.totalPoint > 0 ? level.config.totalPoint : 1;
  if (target === 1 && !hasGold) return { key: 'adventure.play.victoryGrid.singleSquare' };
  return {
    key: hasGold
      ? 'adventure.play.victoryGrid.targetPoints'
      : 'adventure.play.victoryGrid.targetSquares',
    params: { p1: Math.max(p1, target), target },
  };
}

export function resolveVictoryAnchorPoint(gameState: GameState): Point {
  const p1Squares = gameState.completedSquares.filter((s) => s.completedBy === 'player1');
  const lastSquare = p1Squares[p1Squares.length - 1];
  if (lastSquare) {
    const sum = lastSquare.corners.reduce(
      (acc, c) => ({ row: acc.row + c.row, col: acc.col + c.col }),
      { row: 0, col: 0 },
    );
    return { row: sum.row / 4, col: sum.col / 4 };
  }
  return {
    row: (gameState.grid.nbRow - 1) / 2,
    col: (gameState.grid.nbCol - 1) / 2,
  };
}
