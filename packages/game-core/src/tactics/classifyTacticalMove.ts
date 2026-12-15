import { findDefenseThreats, findForkMoves, scanGridSquares } from '../ai/priorities/index.js';
import type { PlayerId, Point } from '../grid/index.js';
import { isCellFree, isPointInBounds, pointsEqual } from '../grid/index.js';
import { getActiveGoldDots } from '../modifiers/index.js';
import { isTiltedAllowed } from '../squares/index.js';
import type { GameState } from '../turn/types.js';
import type { TacticalMoveType } from './types.js';

export function classifyTacticalMove(
  stateBefore: GameState,
  move: Point,
  player: PlayerId,
): TacticalMoveType | null {
  if (!isPointInBounds(move, stateBefore.grid.nbRow, stateBefore.grid.nbCol)) return null;
  if (!isCellFree(stateBefore.grid, move)) return null;

  const scanned = scanGridSquares(stateBefore.grid, player, stateBefore.completedSquares, {
    pointToHit: stateBefore.config.pointToHit,
    goldDots: getActiveGoldDots(stateBefore),
    allowTilted: isTiltedAllowed(stateBefore.config),
    squareSizes: stateBefore.config.squareSizes,
  });

  if (findForkMoves(scanned, false).some((p) => pointsEqual(p, move))) {
    return 'fork';
  }
  if (findDefenseThreats(scanned, false).some((p) => pointsEqual(p, move))) {
    return 'block';
  }
  return null;
}
