import type { GameState, MoveResult, Point } from '@fourandsquare/game-core';
import type { GameSessionEvent } from './types.js';

export function emitApplyMoveEvents(
  prev: GameState,
  point: Point,
  result: MoveResult,
  onEvent?: (event: GameSessionEvent) => void,
): void {
  if (!onEvent) return;
  onEvent({ type: 'stonePlaced', player: prev.activePlayer, point });
  for (const square of result.newSquares) {
    onEvent({
      type: 'squareFormed',
      player: prev.activePlayer,
      square,
      comboCount: result.newSquares.length,
    });
  }
  if (result.extraTurn) {
    onEvent({ type: 'bonusTurn', player: prev.activePlayer });
  }
  if (result.state.endResult.isGameOver) {
    onEvent({ type: 'gameOver', winner: result.state.endResult.winner ?? null });
  }
}

export function emitSkipTurnEvents(
  nextState: GameState,
  onEvent?: (event: GameSessionEvent) => void,
): void {
  if (!onEvent) return;
  if (nextState.endResult.isGameOver) {
    onEvent({ type: 'gameOver', winner: nextState.endResult.winner ?? null });
  }
}
