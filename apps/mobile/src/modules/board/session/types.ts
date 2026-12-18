import type {
  AiProfileKey,
  AiStyle,
  BonusCommandResult,
  BonusId,
  BonusSessionState,
  GameEndResult,
  GameState,
  PlayerId,
  Point,
  RandomPort,
  Square,
  TacticalMoveType,
} from '@fourandsquare/game-core';
import type { ClockPort, SchedulerPort } from '../../../shared/lib/ports/index.js';

export type SessionStatus = 'idle' | 'playing' | 'paused' | 'game_over';
export type PlayerController = 'human' | 'ai';

export interface TacticalFeedbackOptions {
  readonly block: boolean;
  readonly fork: boolean;
}

export type GameSessionEvent =
  | {
      readonly type: 'stonePlaced';
      readonly player: PlayerId;
      readonly controller: PlayerController;
      readonly point: Point;
    }
  | {
      readonly type: 'squareFormed';
      readonly player: PlayerId;
      readonly controller: PlayerController;
      readonly square: Square;
      readonly comboCount: number;
      readonly isGold?: boolean;
    }
  | {
      readonly type: 'bonusTurn';
      readonly player: PlayerId;
      readonly controller: PlayerController;
    }
  | {
      readonly type: 'tacticalMove';
      readonly player: PlayerId;
      readonly controller: PlayerController;
      readonly point: Point;
      readonly tacticalType: TacticalMoveType;
    }
  | {
      readonly type: 'gameOver';
      readonly player: PlayerId | 'draw' | null;
      readonly winner: PlayerId | 'draw' | null;
      readonly controller: PlayerController | null;
    };

export interface GameSessionPorts {
  readonly clock: ClockPort;
  readonly scheduler: SchedulerPort;
  readonly random: RandomPort;
}

export interface GameSessionOptions {
  readonly vsAi?: boolean;
  readonly aiLevel?: AiProfileKey | number;
  readonly aiStyle?: AiStyle;
  readonly defenseMalus?: number;
  readonly attackDelta?: number;
  readonly defenseDelta?: number;
  readonly controllers?: Partial<Record<PlayerId, PlayerController>>;
  readonly onEvent?: (event: GameSessionEvent) => void;
  readonly ports?: Partial<GameSessionPorts>;
  readonly chronoSeconds?: number;
  readonly equippedBonuses?: readonly (BonusId | null)[];
  readonly tacticalFeedback?: TacticalFeedbackOptions;
  readonly stageKey?: string | number;
  readonly isPaused?: boolean;
}

export interface GameSessionReturn {
  readonly state: GameState;
  readonly play: (point: Point) => void;
  readonly status: SessionStatus;
  readonly aiThinking: boolean;
  readonly remainingMs: number | null;
  readonly result: GameEndResult;
  readonly restart: () => void;
  readonly isBonusTurn: boolean;
  readonly controllers: Record<PlayerId, PlayerController>;
  readonly lastAiMove: Point | null;
  readonly bonusState: BonusSessionState;
  readonly history: readonly GameState[];
  readonly useBonus: (bonusId: BonusId, targetPoint?: Point) => BonusCommandResult;
  readonly revertLock?: (lockedPoint: Point) => void;
}
