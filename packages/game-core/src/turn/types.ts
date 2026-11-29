import type { Grid, PlayerId, Point } from '../grid/index.js';
import type { LevelConfig } from '../config/index.js';
import type { Square } from '../squares/index.js';
import type { GameEndResult } from '../endgame/index.js';
import type { SubmergedPlayerDot } from '../modifiers/index.js';

export interface GameState {
  readonly config: LevelConfig;
  readonly grid: Grid;
  readonly activePlayer: PlayerId;
  readonly movesCount: number;
  readonly scores: Readonly<Record<PlayerId, number>>;
  readonly completedSquares: readonly Square[];
  readonly endResult: GameEndResult;
  readonly elapsedMs?: number;
  readonly capturedGold?: Readonly<Record<PlayerId, readonly Point[]>>;
  readonly activeGoldDots?: readonly Point[];
  readonly iceDots?: readonly Point[];
  readonly pendingThawCount?: number;
  readonly tideTurnCount?: number;
  readonly tideLevel?: number;
  readonly submergedDots?: readonly Point[];
  readonly submergedPlayerDots?: readonly SubmergedPlayerDot[];
  readonly doubleSquareMoves?: Readonly<Record<PlayerId, number>>;
}

export interface ApplyMoveOptions {
  readonly replayActive?: boolean;
  readonly thawDots?: readonly Point[];
  readonly manualThaw?: boolean;
}

export interface MoveResult {
  readonly state: GameState;
  readonly newSquares: readonly Square[];
  readonly extraTurn: boolean;
  readonly comboExtraTurn?: boolean;
  readonly replayConsumed?: boolean;
  readonly thawedDots?: readonly Point[];
  readonly tideExtinguished?: boolean;
  readonly newGoldDots?: readonly Point[];
}
