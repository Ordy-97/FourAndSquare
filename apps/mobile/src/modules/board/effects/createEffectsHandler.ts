import { POINT_APPEAR_DURATION_MS, SQUARE_FORMED_DURATION_MS } from '../config/index.js';
import type { GameSessionEvent } from '../session/types.js';
import type { EffectsHandlerOptions } from './types.js';

function handleStonePlaced(
  event: Extract<GameSessionEvent, { type: 'stonePlaced' }>,
  options: EffectsHandlerOptions,
): void {
  if (options.soundEnabled()) options.audio.play('place');
  if (options.hapticsEnabled()) void options.haptics.impact('light');
  options.triggerAnimation?.({
    type: 'point_placed',
    point: event.point,
    startMs: Date.now(),
    durationMs: POINT_APPEAR_DURATION_MS,
  });
}

function handleSquareFormed(
  event: Extract<GameSessionEvent, { type: 'squareFormed' }>,
  options: EffectsHandlerOptions,
): void {
  if (options.soundEnabled()) {
    if (event.comboCount > 1) {
      const rate = Math.min(2.0, 1.0 + (event.comboCount - 1) * 0.15);
      options.audio.play('combo', { rate });
    } else {
      options.audio.play('square');
    }
  }
  if (options.hapticsEnabled()) void options.haptics.impact('medium');
  options.triggerAnimation?.({
    type: 'square_formed',
    square: event.square,
    startMs: Date.now(),
    durationMs: SQUARE_FORMED_DURATION_MS,
  });
}

function handleGameOver(
  event: Extract<GameSessionEvent, { type: 'gameOver' }>,
  options: EffectsHandlerOptions,
): void {
  if (options.soundEnabled()) {
    if (event.winner === 'player1') {
      options.audio.play('win');
    } else if (event.winner === 'player2') {
      options.audio.play('lose');
    }
  }
  if (options.hapticsEnabled()) void options.haptics.impact('heavy');
}

export function createEffectsHandler(
  options: EffectsHandlerOptions,
): (event: GameSessionEvent) => void {
  return (event: GameSessionEvent) => {
    if (event.type === 'stonePlaced') {
      handleStonePlaced(event, options);
    } else if (event.type === 'squareFormed') {
      handleSquareFormed(event, options);
    } else if (event.type === 'bonusTurn') {
      if (options.hapticsEnabled()) void options.haptics.impact('success');
      options.triggerBanner?.();
    } else if (event.type === 'gameOver') {
      handleGameOver(event, options);
    }
  };
}
