import type { BonusId } from '../config/index.js';
import type { GameState } from '../turn/index.js';
import type { Point } from '../grid/index.js';

export interface BonusSlotState {
  readonly id: BonusId;
  readonly used: boolean;
}

export interface BonusSessionState {
  readonly slots: readonly [BonusSlotState | null, BonusSlotState | null];
  readonly bonusUsed: readonly BonusId[];
  readonly replayActive: boolean;
  readonly turnTimerDisabled: boolean;
  readonly addedTimeSeconds: number;
  readonly history: readonly GameState[];
}

export type BonusRejectionReason =
  | 'not_allowed'
  | 'slot_not_found'
  | 'slot_already_used'
  | 'game_over'
  | 'not_player_turn'
  | 'no_moves_to_undo'
  | 'invalid_target'
  | 'already_active';

export interface BonusCommandResult {
  readonly success: boolean;
  readonly bonusId: BonusId;
  readonly reason?: BonusRejectionReason;
  readonly hintMove?: Point | null;
  readonly gameState: GameState;
  readonly bonusState: BonusSessionState;
}

export interface BonusExecuteOptions {
  readonly targetPoint?: Point;
  readonly elapsedMs?: number;
}
