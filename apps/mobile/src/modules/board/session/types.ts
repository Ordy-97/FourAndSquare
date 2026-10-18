import type {
  AiProfileKey,
  GameEndResult,
  GameState,
  PlayerId,
  Point,
  RandomPort,
  Square,
} from '@fourandsquare/game-core';
import type { ClockPort, SchedulerPort } from '../../../shared/lib/ports/index.js';

export type SessionStatus = 'idle' | 'playing' | 'paused' | 'game_over';

export type GameSessionEvent =
  | { readonly type: 'stonePlaced'; readonly player: PlayerId; readonly point: Point }
  | {
      readonly type: 'squareFormed';
      readonly player: PlayerId;
      readonly square: Square;
      readonly comboCount: number;
    }
  | { readonly type: 'bonusTurn'; readonly player: PlayerId }
  | { readonly type: 'gameOver'; readonly winner: PlayerId | 'draw' | null };

export interface GameSessionPorts {
  readonly clock: ClockPort;
  readonly scheduler: SchedulerPort;
  readonly random: RandomPort;
}

export interface GameSessionOptions {
  readonly vsAi?: boolean;
  readonly aiLevel?: AiProfileKey;
  readonly onEvent?: (event: GameSessionEvent) => void;
  readonly ports?: Partial<GameSessionPorts>;
  readonly chronoSeconds?: number;
}

export interface GameSessionReturn {
  readonly state: GameState;
  readonly play: (point: Point) => void;
  readonly status: SessionStatus;
  readonly aiThinking: boolean;
  readonly remainingMs: number | null;
  readonly result: GameEndResult;
  readonly restart: () => void;
}
