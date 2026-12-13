import type {
  BonusId,
  DetectedMotif,
  GameEndResult,
  GameState,
  LevelConfig,
  StarSlotEarned,
} from '@fourandsquare/game-core';
import type { EconomyData } from '../../economy/index.js';

export type AdventureDefeatReason =
  'opponentWon' | 'lockRequired' | 'movesExceeded' | 'timeExceeded' | 'surrender';

export interface ApplyLevelResultInput {
  readonly attemptId: string;
  readonly levelNumber: number;
  readonly levelConfig: LevelConfig;
  readonly consumesLife: boolean;
  readonly movesCount: number;
  readonly playerSquares?: number;
  readonly playerSeconds?: number;
  readonly margin?: number;
  readonly isVictory: boolean;
  readonly surrender?: boolean;
  readonly defeatReason?: AdventureDefeatReason;
  readonly endResult?: GameEndResult;
  readonly previousEconomy: EconomyData;
  readonly nowMs?: number;
  readonly processedAttempts: ReadonlySet<string>;
  readonly history?: readonly GameState[];
  readonly bonusUsed?: readonly BonusId[];
  readonly finalState?: GameState;
}

export interface ApplyLevelResultOutput {
  readonly attemptId: string;
  readonly isDuplicate: boolean;
  readonly isVictory: boolean;
  readonly defeatReason?: AdventureDefeatReason;
  readonly starsEarned: number;
  readonly bestStars: number;
  readonly isFirstWin: boolean;
  readonly xpGained: number;
  readonly coinsGained: number;
  readonly lifeLost: boolean;
  readonly nextEconomy: EconomyData;
  readonly detectedMotifs?: readonly DetectedMotif[];
  readonly earnedSlots?: StarSlotEarned;
  readonly mergedSlots?: StarSlotEarned;
  readonly newlyEarnedSlots?: StarSlotEarned;
  readonly stonesGained?: number;
}
