import type { GameState, MoveResult, PlayerId, Point } from '@fourandsquare/game-core';
import {
  classifyTacticalMove,
  filterCountedSquares,
  getActiveGoldDots,
  squareContainsGoldDot,
} from '@fourandsquare/game-core';
import type { GameSessionEvent, PlayerController, TacticalFeedbackOptions } from './types.js';
import { computeComboChain } from './comboChain.js';

export interface EmitMoveContext {
  readonly prev: GameState;
  readonly point: Point;
  readonly result: MoveResult;
  readonly tacticalFeedback?: TacticalFeedbackOptions;
}

function emitSquareEvents(
  ctx: EmitMoveContext,
  controllers: Record<PlayerId, PlayerController>,
  onEvent: (event: GameSessionEvent) => void,
  history?: GameSessionEvent[],
): number {
  const squares = filterCountedSquares(ctx.result.newSquares);
  const first = squares[0];
  if (!first) return 0;
  const player = ctx.prev.activePlayer;
  const controller = controllers[player];
  const mockSq: GameSessionEvent = {
    type: 'squareFormed',
    player,
    controller,
    square: first,
    comboCount: 1,
  };
  const synthetic = history ? [...history, mockSq] : [mockSq];
  const comboCount = Math.max(squares.length, computeComboChain(synthetic));

  const activeGold = getActiveGoldDots(ctx.prev);
  for (const square of squares) {
    const sqEvent: GameSessionEvent = {
      type: 'squareFormed',
      player,
      controller,
      square,
      comboCount,
      isGold: squareContainsGoldDot(square, activeGold),
    };
    history?.push(sqEvent);
    onEvent(sqEvent);
  }
  return comboCount;
}

function emitGameOverEvent(
  endResult: GameState['endResult'],
  controllers: Record<PlayerId, PlayerController>,
  onEvent: (event: GameSessionEvent) => void,
  history?: GameSessionEvent[],
): void {
  if (!endResult.isGameOver) return;
  const winner = endResult.winner ?? null;
  const isWinnerPlayer = winner === 'player1' || winner === 'player2';
  const gameOverController = isWinnerPlayer ? controllers[winner] : null;
  const goEvent: GameSessionEvent = {
    type: 'gameOver',
    player: winner,
    winner,
    controller: gameOverController,
  };
  history?.push(goEvent);
  onEvent(goEvent);
}

function maybeEmitTacticalEvent(
  ctx: EmitMoveContext,
  controller: PlayerController,
  comboCount: number,
  onEvent: (event: GameSessionEvent) => void,
): void {
  const tf = ctx.tacticalFeedback;
  if (controller !== 'human' || !tf || comboCount >= 2) return;
  const tacticalType = classifyTacticalMove(ctx.prev, ctx.point, ctx.prev.activePlayer);
  if (!tacticalType) return;
  if ((tacticalType === 'block' && !tf.block) || (tacticalType === 'fork' && !tf.fork)) return;
  onEvent({
    type: 'tacticalMove',
    player: ctx.prev.activePlayer,
    controller,
    point: ctx.point,
    tacticalType,
  });
}

export function emitApplyMoveEvents(
  ctx: EmitMoveContext,
  controllers: Record<PlayerId, PlayerController>,
  onEvent?: (event: GameSessionEvent) => void,
  history?: GameSessionEvent[],
): void {
  if (!onEvent) return;
  const { prev, point, result } = ctx;
  const player = prev.activePlayer;
  const controller = controllers[player];
  const stoneEvent: GameSessionEvent = { type: 'stonePlaced', player, controller, point };
  history?.push(stoneEvent);
  onEvent(stoneEvent);

  const comboCount = emitSquareEvents(ctx, controllers, onEvent, history);
  maybeEmitTacticalEvent(ctx, controller, comboCount, onEvent);

  if (result.extraTurn) {
    const bonusEvent: GameSessionEvent = { type: 'bonusTurn', player, controller };
    history?.push(bonusEvent);
    onEvent(bonusEvent);
  }
  emitGameOverEvent(result.state.endResult, controllers, onEvent, history);
}

export function emitSkipTurnEvents(
  nextState: GameState,
  controllers: Record<PlayerId, PlayerController>,
  onEvent?: (event: GameSessionEvent) => void,
): void {
  if (!onEvent) return;
  emitGameOverEvent(nextState.endResult, controllers, onEvent);
}
