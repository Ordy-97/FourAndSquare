import type { Point } from '../../grid/index.js';
import type { RandomPort } from '../../types.js';

export function pickRandomMove(moves: readonly Point[], random: RandomPort): Point | null {
  if (moves.length === 0) {
    return null;
  }
  const rawIndex = Math.floor(random.next() * moves.length);
  const index = Math.max(0, Math.min(moves.length - 1, rawIndex));
  return moves[index] ?? null;
}
