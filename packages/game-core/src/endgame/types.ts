import type { PlayerId } from '../grid/index.js';

export type GameEndReason =
  | 'gridFull'
  | 'noPotentialSquares'
  | 'fatReached'
  | 'targetScoreReached'
  | 'movesExhausted'
  | 'timeExhausted'
  | 'opponentScored';

export interface GameEndResult {
  readonly isGameOver: boolean;
  readonly reason?: GameEndReason;
  readonly winner?: PlayerId | 'draw' | null;
  readonly isVictory?: boolean;
}
