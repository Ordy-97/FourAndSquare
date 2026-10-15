import type { PlayerId, Point } from '@fourandsquare/game-core';

export interface GameSessionState {
  readonly activePlayer: PlayerId;
  readonly selectedPoints: readonly Point[];
  readonly scorePlayer1: number;
  readonly scorePlayer2: number;
}
