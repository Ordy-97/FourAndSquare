import {
  findDefenseThreats,
  findWinningMoves,
  scanGridSquares,
  type ScannedSquare,
} from '../ai/priorities/index.js';
import type { PlayerId, Point } from '../grid/index.js';
import { isCellFree, isPointInBounds, pointsEqual } from '../grid/index.js';
import { getActiveGoldDots } from '../modifiers/index.js';
import { isTiltedAllowed } from '../squares/index.js';
import type { GameState } from '../turn/types.js';

function advancesPotentialSquare(sq: ScannedSquare, move: Point): boolean {
  if (sq.opponentCorners.length > 0 || sq.inactiveCorners.length > 0) return false;
  if (sq.ownedCorners.length < 1) return false;
  return sq.emptyCorners.some((corner) => pointsEqual(corner, move));
}

export function isProgressMove(stateBefore: GameState, move: Point, player: PlayerId): boolean {
  if (!isPointInBounds(move, stateBefore.grid.nbRow, stateBefore.grid.nbCol)) return false;
  if (!isCellFree(stateBefore.grid, move)) return false;

  const scanned = scanGridSquares(stateBefore.grid, player, stateBefore.completedSquares, {
    pointToHit: stateBefore.config.pointToHit,
    goldDots: getActiveGoldDots(stateBefore),
    allowTilted: isTiltedAllowed(stateBefore.config),
    squareSizes: stateBefore.config.squareSizes,
  });

  if (findWinningMoves(scanned, false).some((p) => pointsEqual(p, move))) return true;
  if (findDefenseThreats(scanned, false).some((p) => pointsEqual(p, move))) return true;
  return scanned.some((sq) => advancesPotentialSquare(sq, move));
}
