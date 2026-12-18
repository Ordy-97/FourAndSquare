import type { BonusId, MotifId } from '../config/index.js';
import type { PlayerId, Point } from '../grid/index.js';
import type { GameState } from '../turn/types.js';

export interface DetectedMotif {
  readonly motifId: MotifId;
  readonly count: number;
}

export interface MotifTransition {
  readonly stateBefore: GameState;
  readonly move: Point;
  readonly stateAfter?: GameState;
}

export type MotifHistoryStep = GameState | MotifTransition;

export interface MotifDetectionContext {
  readonly localPlayer?: PlayerId;
  readonly bonusUsed?: readonly BonusId[];
  readonly initialState?: GameState;
}
