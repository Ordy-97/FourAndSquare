import type { Point } from '../grid/index.js';
import { createPoint, isCellFree } from '../grid/index.js';
import type { GameState } from './types.js';

export function legalMoves(state: GameState): readonly Point[] {
  if (state.endResult.isGameOver) {
    return Object.freeze([]);
  }
  const moves: Point[] = [];
  for (let r = 0; r < state.grid.nbRow; r += 1) {
    for (let c = 0; c < state.grid.nbCol; c += 1) {
      const point = createPoint(r, c);
      if (isCellFree(state.grid, point)) {
        moves.push(point);
      }
    }
  }
  return Object.freeze(moves);
}
