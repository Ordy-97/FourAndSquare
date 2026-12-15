import type { SquareSizesConfig } from '../../config/index.js';
import type { Grid, PlayerId, Point } from '../../grid/index.js';
import { setCell } from '../../grid/index.js';
import type { Square } from '../../squares/index.js';
import { detectNewSquares } from '../../squares/index.js';
import type { ScannedSquare } from './squareScanner.js';
import { scanGridSquares } from './squareScanner.js';
import { findWinningMoves } from './winning.js';

export interface ComboTarget {
  readonly grid: Grid;
  readonly player: PlayerId;
  readonly completedSquares: readonly Square[];
  readonly pointToHit?: Point | null;
  readonly squareSizes?: SquareSizesConfig;
}

export function findComboMoves(
  target: ComboTarget,
  scannedSquares: readonly ScannedSquare[],
): readonly Point[] {
  const winningMoves = findWinningMoves(scannedSquares);
  const comboMoves: Point[] = [];

  for (const move of winningMoves) {
    const nextGrid = setCell(target.grid, move, target.player);
    const newSquares = detectNewSquares(nextGrid, move, target.player, {
      existingSquares: target.completedSquares,
      pointToHit: target.pointToHit,
      squareSizes: target.squareSizes,
    });
    const allCompleted = [...target.completedSquares, ...newSquares];
    const options = {
      ...(target.pointToHit ? { pointToHit: target.pointToHit } : {}),
      ...(target.squareSizes ? { squareSizes: target.squareSizes } : {}),
    };
    const nextScanned = scanGridSquares(nextGrid, target.player, allCompleted, options);
    const followUpWins = findWinningMoves(nextScanned);

    if (followUpWins.length > 0) {
      comboMoves.push(move);
    }
  }

  return comboMoves;
}
