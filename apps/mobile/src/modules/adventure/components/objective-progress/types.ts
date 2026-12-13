import type { ReactNode } from 'react';
import type { GameState, LevelConfig } from '@fourandsquare/game-core';

export type VisualObjectiveType =
  | 'targetScore'
  | 'fat'
  | 'maxSquares'
  | 'capture'
  | 'shape'
  | 'doubleSquare'
  | 'survive'
  | 'noConcede';

export interface ObjectiveProgressContext {
  readonly config: LevelConfig;
  readonly gameState: GameState;
  readonly p1Squares: number;
  readonly p2Squares: number;
  readonly goldSlots?: number;
  readonly t: (key: string, params?: Record<string, unknown>) => string;
}

export type ObjectiveRenderer = (ctx: ObjectiveProgressContext) => ReactNode;
