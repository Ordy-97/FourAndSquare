import type { MotifId } from '@fourandsquare/game-core';
import type { PendingBuild } from '../../sanctuary/index.js';

export type SequencePhase =
  | 'idle'
  | 'illuminate'
  | 'celebrate'
  | 'ready'
  | 'flight'
  | 'motif'
  | 'stoneFill'
  | 'build'
  | 'pawn'
  | 'objective'
  | 'done';

export type SequenceBuildPayload = PendingBuild;

export interface StoneFillPayload {
  readonly chapterId: string;
  readonly stonesGained: number;
  readonly fromStones: number;
  readonly toStones: number;
  readonly builtTiers: number;
  readonly tierCost: number;
}

export interface SequenceContext {
  readonly sequenceId?: string;
  readonly isVictory: boolean;
  readonly starsEarned: number;
  readonly xpGained: number;
  readonly coinsGained: number;
  readonly stonesGained?: number;
  readonly chapterId?: string;
  readonly earnedMotifId?: MotifId;
  readonly skipSequenceMotifFlight?: boolean;
  readonly stoneFill?: StoneFillPayload;
  readonly reserveStones?: number;
  readonly previousCoins: number;
  readonly previousStars: number;
  readonly previousWinStreak: number;
  readonly nextWinStreak: number;
  readonly defeatReason?: string;
  readonly fromLevelNumber: number;
  readonly toLevelNumber: number | null;
  readonly chapterUnlocked: boolean;
  readonly autoOpenNext?: boolean;
  readonly advancePawn?: boolean;
  readonly openedNewObjective?: boolean;
  readonly buildSkipped?: boolean;
  readonly build?: SequenceBuildPayload;
}

export interface SequenceState {
  readonly phase: SequencePhase;
  readonly context: SequenceContext | null;
  readonly displayedStars: number;
  readonly displayedXp: number;
  readonly displayedCoins: number;
  readonly displayedWinStreak: number;
  readonly topBarCoins: number;
  readonly topBarStars: number;
  readonly isIlluminating: boolean;
  readonly isFlightActive: boolean;
  readonly isMotifAbsorbing?: boolean;
  readonly isPawnMoving: boolean;
}

export type SequenceEvent =
  | { readonly type: 'START'; readonly context: SequenceContext }
  | { readonly type: 'STEP_STAR'; readonly starIndex: number }
  | { readonly type: 'PROGRESS_COUNTERS'; readonly xp: number; readonly coins: number }
  | { readonly type: 'ADD_DOUBLED_COINS'; readonly coinsAdded: number }
  | { readonly type: 'FINISH_ILLUMINATE' }
  | { readonly type: 'FINISH_CELEBRATE' }
  | { readonly type: 'CONTINUE_CLICKED'; readonly build?: SequenceBuildPayload }
  | { readonly type: 'NEXT_LEVEL_CLICKED'; readonly build?: SequenceBuildPayload }
  | { readonly type: 'TOKENS_LANDED' }
  | {
      readonly type: 'FINISH_FLIGHT';
      readonly build?: SequenceBuildPayload;
      readonly stoneFill?: StoneFillPayload;
      readonly reserveStones?: number;
      readonly skipMotif?: boolean;
    }
  | { readonly type: 'MOTIF_IMPACT' }
  | {
      readonly type: 'FINISH_MOTIF';
      readonly build?: SequenceBuildPayload;
      readonly stoneFill?: StoneFillPayload;
      readonly reserveStones?: number;
    }
  | { readonly type: 'FINISH_STONE_FILL' }
  | { readonly type: 'START_BUILD'; readonly build: SequenceBuildPayload }
  | { readonly type: 'FINISH_BUILD_SCROLL' }
  | { readonly type: 'FINISH_BUILD_RISE' }
  | { readonly type: 'BUILD_SHEET_CLOSED' }
  | { readonly type: 'OPEN_SANCTUARY' }
  | { readonly type: 'FINISH_PAWN' }
  | { readonly type: 'OBJECTIVE_OPENED' }
  | { readonly type: 'SKIP' }
  | { readonly type: 'RESET' };
