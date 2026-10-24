import {
  COMBO_INDICATOR_DURATION_MS,
  POINT_APPEAR_DURATION_MS,
  SQUARE_FORMED_DURATION_MS,
} from '../config/index.js';
import type { GameSessionEvent, PlayerController } from '../session/types.js';
import { EFFECTS_POLICY, type EffectRule } from './effectsPolicy.js';
import type { EffectsHandlerOptions } from './types.js';

function applyAudio(
  rule: EffectRule,
  event: GameSessionEvent,
  controller: PlayerController,
  options: EffectsHandlerOptions,
): void {
  if (!rule.sound || !options.soundEnabled()) return;
  const key = typeof rule.sound.key === 'function' ? rule.sound.key(event) : rule.sound.key;
  if (!key) return;
  const rate = rule.sound.getRate?.(event);
  options.audio.play(key, { volume: rule.sound.volume, rate, controller });
}

function applyHaptics(
  rule: EffectRule,
  controller: PlayerController,
  options: EffectsHandlerOptions,
): void {
  if (!rule.haptics || !options.hapticsEnabled()) return;
  void options.haptics.impact(rule.haptics, { controller });
}

function applyAnimation(
  rule: EffectRule,
  event: GameSessionEvent,
  controller: PlayerController,
  options: EffectsHandlerOptions,
): void {
  if (!rule.animation || !options.triggerAnimation) return;
  if (event.type === 'stonePlaced') {
    options.triggerAnimation({
      type: 'point_placed',
      point: event.point,
      startMs: Date.now(),
      durationMs: POINT_APPEAR_DURATION_MS,
    });
  } else if (event.type === 'squareFormed') {
    options.triggerAnimation({
      type: 'square_formed',
      square: event.square,
      startMs: Date.now(),
      durationMs: SQUARE_FORMED_DURATION_MS,
    });
    if (controller === 'human' && event.comboCount >= 2) {
      options.triggerAnimation({
        type: 'combo_indicator',
        square: event.square,
        count: event.comboCount,
        startMs: Date.now(),
        durationMs: COMBO_INDICATOR_DURATION_MS,
      });
    }
  }
}

export function createEffectsHandler(
  options: EffectsHandlerOptions,
): (event: GameSessionEvent) => void {
  return (event: GameSessionEvent) => {
    const controller = event.controller;
    if (!controller) return;
    const rule = EFFECTS_POLICY[event.type]?.[controller];
    if (!rule) return;

    applyAudio(rule, event, controller, options);
    applyHaptics(rule, controller, options);
    applyAnimation(rule, event, controller, options);
    if (rule.replayIndicator && event.type === 'bonusTurn') {
      options.onReplayIndicator?.(event.player);
    }
  };
}
