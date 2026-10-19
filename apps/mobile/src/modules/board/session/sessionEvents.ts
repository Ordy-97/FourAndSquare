import type { GameState, MoveResult, PlayerId, Point } from '@fourandsquare/game-core';
import type { GameSessionEvent, PlayerController } from './types.js';

export interface EmitMoveContext {
  readonly prev: GameState;
  readonly point: Point;
  readonly result: MoveResult;
}

export function emitApplyMoveEvents(
  ctx: EmitMoveContext,
  controllers: Record<PlayerId, PlayerController>,
  onEvent?: (event: GameSessionEvent) => void,
): void {
  if (!onEvent) return;
  const { prev, point, result } = ctx;
  const player = prev.activePlayer;
  const controller = controllers[player];
  onEvent({ type: 'stonePlaced', player, controller, point });
  for (const square of result.newSquares) {
    onEvent({
      type: 'squareFormed',
      player,
      controller,
      square,
      comboCount: result.newSquares.length,
    });
  }
  if (result.extraTurn) {
    onEvent({ type: 'bonusTurn', player, controller });
  }
  if (result.state.endResult.isGameOver) {
    const winner = result.state.endResult.winner ?? null;
    const isWinnerPlayer = winner === 'player1' || winner === 'player2';
    const gameOverController = isWinnerPlayer ? controllers[winner] : null;
    onEvent({
      type: 'gameOver',
      player: winner,
      winner,
      controller: gameOverController,
    });
  }
}

export function emitSkipTurnEvents(
  nextState: GameState,
  controllers: Record<PlayerId, PlayerController>,
  onEvent?: (event: GameSessionEvent) => void,
): void {
  if (!onEvent) return;
  if (nextState.endResult.isGameOver) {
    const winner = nextState.endResult.winner ?? null;
    const isWinnerPlayer = winner === 'player1' || winner === 'player2';
    const gameOverController = isWinnerPlayer ? controllers[winner] : null;
    onEvent({
      type: 'gameOver',
      player: winner,
      winner,
      controller: gameOverController,
    });
  }
}
