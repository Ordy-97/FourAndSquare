import type { MutableRefObject } from 'react';
import {
  findBigClosableSquare,
  findComboOpportunity,
  findNestedClosableSquare,
  getHint,
  isSquareStrictlyInside,
  type GameState,
  type Point,
  type Square,
} from '@fourandsquare/game-core';
import type { MascotExpression } from '../components/MascotAvatar.js';
import { MASCOT_IDLE_TRIGGER_MS } from '../config/mascotConfig.js';
import { buildMascotTriggerHint, type MascotTriggerKind } from '../services/mascotCoachPolicy.js';

export interface ActiveMascotHint {
  readonly kind: MascotTriggerKind | 'proactive_nested' | 'proactive_big';
  readonly bubbleKey: string;
  readonly expression: MascotExpression;
  readonly hintPoint: Point | null;
  readonly hintSquare: readonly Point[] | null;
}

export interface MascotTriggerConfig {
  readonly enabled: boolean;
  readonly isTutorialActive: boolean;
}

export interface MascotRuntimeRefs {
  readonly lastShownAtRef: MutableRefObject<number | null>;
  readonly streakRef: MutableRefObject<number>;
  readonly idleMsRef: MutableRefObject<number>;
  readonly activeRef: MutableRefObject<ActiveMascotHint | null>;
}

export function tryBuildTrigger(input: {
  readonly kind: MascotTriggerKind;
  readonly config: MascotTriggerConfig;
  readonly refs: MascotRuntimeRefs;
  readonly point: Point | null;
  readonly square: readonly Point[] | null;
}): ActiveMascotHint | null {
  const { kind, config, refs, point, square } = input;
  const nowMs = Date.now();
  const base = buildMascotTriggerHint(
    kind,
    {
      enabled: config.enabled,
      isTutorialActive: config.isTutorialActive,
      lastShownAtMs: refs.lastShownAtRef.current,
      goodMoveStreak: refs.streakRef.current,
      hasActiveBubble: Boolean(refs.activeRef.current),
    },
    nowMs,
  );
  if (!base) return null;
  refs.lastShownAtRef.current = nowMs;
  return { ...base, hintPoint: point, hintSquare: square };
}

export function resolveIdleHint(input: {
  readonly gameState: GameState;
  readonly config: MascotTriggerConfig;
  readonly refs: MascotRuntimeRefs;
}): ActiveMascotHint | null {
  const { gameState, config, refs } = input;
  if (refs.activeRef.current) return null;
  refs.idleMsRef.current += 500;
  if (refs.idleMsRef.current < MASCOT_IDLE_TRIGGER_MS) return null;
  const nested = findNestedClosableSquare(gameState, 'player1');
  const kind: MascotTriggerKind = nested ? 'missed_nested' : 'idle_8s';
  const point = nested?.point ?? getHint(gameState, 'player1', 'best')?.point ?? null;
  return tryBuildTrigger({ kind, config, refs, point, square: nested?.corners ?? null });
}

export function resolvePostAiHint(input: {
  readonly nextState: GameState;
  readonly config: MascotTriggerConfig;
  readonly refs: MascotRuntimeRefs;
}): ActiveMascotHint | null {
  const { nextState, config, refs } = input;
  refs.idleMsRef.current = 0;
  if (!config.enabled || config.isTutorialActive || nextState.endResult.isGameOver) return null;
  const nested = findNestedClosableSquare(nextState, 'player1');
  if (nested) {
    return tryBuildTrigger({
      kind: 'missed_nested',
      config,
      refs,
      point: nested.point,
      square: nested.corners,
    });
  }
  const comboPoint = findComboOpportunity(nextState, 'player1');
  if (!comboPoint) return null;
  return tryBuildTrigger({
    kind: 'combo_available',
    config,
    refs,
    point: comboPoint,
    square: null,
  });
}

export function resolveLevel5LiveHint(params: {
  readonly levelNumber: number;
  readonly gameState: GameState;
  readonly aiThinking: boolean;
  readonly enabled: boolean;
}): ActiveMascotHint | null {
  const { levelNumber, gameState, aiThinking, enabled } = params;
  if (levelNumber !== 5 || !enabled || aiThinking || gameState.endResult.isGameOver) return null;
  if (gameState.activePlayer !== 'player1') return null;
  const nested = findNestedClosableSquare(gameState, 'player1');
  if (nested) {
    return {
      kind: 'proactive_nested',
      bubbleKey: 'adventure.tutorial.mascotNestedReady',
      expression: 'surprised',
      hintPoint: nested.point,
      hintSquare: nested.corners,
    };
  }
  const big = findBigClosableSquare(gameState, 'player1');
  if (!big) return null;
  return {
    kind: 'proactive_big',
    bubbleKey: 'adventure.tutorial.mascotBigSquare',
    expression: 'encouraging',
    hintPoint: big.point,
    hintSquare: big.corners,
  };
}

export function closedAnyNestedSquare(
  closedSquares: readonly Square[],
  existingSquares: readonly Square[],
): boolean {
  return closedSquares.some((sq) =>
    existingSquares.some((outer) => isSquareStrictlyInside(sq, outer)),
  );
}
