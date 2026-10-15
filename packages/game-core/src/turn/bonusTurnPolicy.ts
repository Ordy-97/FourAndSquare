import type { Square } from '../squares/index.js';

/**
 * Pure policy determining whether a move awards a bonus turn.
 * Awards exactly one extra turn if at least one square was formed.
 * Multiple simultaneous squares (e.g. 2 squares from 1 point) award
 * exactly one extra turn.
 */
export function computeExtraTurn(squaresFormed: readonly Square[] | number): boolean {
  const count = typeof squaresFormed === 'number' ? squaresFormed : squaresFormed.length;
  return count > 0;
}
