import {
  AI_POINT_APPEAR_DURATION_MS,
  COMBO_INDICATOR_DURATION_MS,
  POINT_APPEAR_DURATION_MS,
  SQUARE_FORMED_DURATION_MS,
  SQUARE_SIZE_LABEL_DURATION_MS,
} from '../config/index.js';
import { recordDebugAnimation } from '../debug/debugLogs.js';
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

function applyStoneAnimation(
  event: Extract<GameSessionEvent, { type: 'stonePlaced' }>,
  controller: PlayerController,
  options: EffectsHandlerOptions,
): void {
  const durationMs = controller === 'ai' ? AI_POINT_APPEAR_DURATION_MS : POINT_APPEAR_DURATION_MS;
  recordDebugAnimation({ type: 'point_placed', controller, durationMs, point: event.point });
  options.triggerAnimation?.({
    type: 'point_placed',
    point: event.point,
    startMs: Date.now(),
    durationMs,
  });
}

function applySquareAnimation(
  event: Extract<GameSessionEvent, { type: 'squareFormed' }>,
  controller: PlayerController,
  options: EffectsHandlerOptions,
): void {
  options.triggerAnimation?.({
    type: 'square_formed',
    square: event.square,
    startMs: Date.now(),
    durationMs: SQUARE_FORMED_DURATION_MS,
  });
  if (controller === 'human' && event.comboCount >= 2) {
    options.triggerAnimation?.({
      type: 'combo_indicator',
      square: event.square,
      count: event.comboCount,
      startMs: Date.now(),
      durationMs: COMBO_INDICATOR_DURATION_MS,
    });
  }
}

function applyTacticalAnimation(
  event: Extract<GameSessionEvent, { type: 'tacticalMove' }>,
  controller: PlayerController,
  options: EffectsHandlerOptions,
): void {
  if (controller !== 'human') return;
  recordDebugAnimation({
    type: 'tactical_label',
    controller,
    durationMs: COMBO_INDICATOR_DURATION_MS,
    point: event.point,
    labelType: event.tacticalType,
  });
  options.triggerAnimation?.({
    type: 'tactical_label',
    point: event.point,
    labelType: event.tacticalType,
    player: event.player,
    startMs: Date.now(),
    durationMs: COMBO_INDICATOR_DURATION_MS,
  });
  options.onTacticalMove?.(event.tacticalType, event.point);
}

function applyAnimation(
  rule: EffectRule,
  event: GameSessionEvent,
  controller: PlayerController,
  options: EffectsHandlerOptions,
): void {
  if (!rule.animation || !options.triggerAnimation) return;
  if (event.type === 'stonePlaced') applyStoneAnimation(event, controller, options);
  else if (event.type === 'squareFormed') applySquareAnimation(event, controller, options);
  else if (event.type === 'tacticalMove') applyTacticalAnimation(event, controller, options);
}

function triggerSquareExtraLabels(event: GameSessionEvent, options: EffectsHandlerOptions): void {
  if (event.type !== 'squareFormed' || !options.triggerAnimation) return;
  if (event.isGold) {
    options.triggerAnimation({
      type: 'gold_bonus_label',
      square: event.square,
      startMs: Date.now(),
      durationMs: SQUARE_SIZE_LABEL_DURATION_MS,
    });
  }
  if (event.square.size >= 2) {
    options.triggerAnimation({
      type: 'square_size_label',
      square: event.square,
      startMs: Date.now(),
      durationMs: SQUARE_SIZE_LABEL_DURATION_MS,
    });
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
    triggerSquareExtraLabels(event, options);
    if (rule.replayIndicator && event.type === 'bonusTurn') {
      options.onReplayIndicator?.(event.player);
    }
  };
}
