import type { GameState, PlayerId, Point } from '@fourandsquare/game-core';
import { isProgressMove, legalMoves } from '@fourandsquare/game-core';

export interface DebugAnimationEntry {
  readonly type: string;
  readonly controller?: 'human' | 'ai';
  readonly durationMs: number;
  readonly point?: Point;
  readonly labelType?: string;
}

const MAX_LOG_ENTRIES = 100;
const animationLogs: DebugAnimationEntry[] = [];

export function recordDebugAnimation(entry: DebugAnimationEntry): void {
  if (!import.meta.env.DEV) return;
  animationLogs.push(entry);
  if (animationLogs.length > MAX_LOG_ENTRIES) {
    animationLogs.shift();
  }
}

export function getTriggeredAnimations(): readonly DebugAnimationEntry[] {
  return [...animationLogs];
}

export function clearTriggeredAnimations(): void {
  animationLogs.length = 0;
}

export function findAimlessMove(
  state: GameState | null,
  player: PlayerId = 'player1',
): Point | null {
  if (!state || state.endResult.isGameOver) return null;
  for (const pt of legalMoves(state)) {
    if (!isProgressMove(state, pt, player)) {
      return pt;
    }
  }
  return null;
}
