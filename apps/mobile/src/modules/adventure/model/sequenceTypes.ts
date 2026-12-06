export type SequencePhase =
  | 'idle'
  | 'illuminate'
  | 'review'
  | 'celebrate'
  | 'ready'
  | 'flight'
  | 'pawn'
  | 'objective'
  | 'done';

export interface SequenceContext {
  readonly sequenceId?: string;
  readonly isVictory: boolean;
  readonly starsEarned: number;
  readonly xpGained: number;
  readonly coinsGained: number;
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
  readonly isPawnMoving: boolean;
}

export type SequenceEvent =
  | { readonly type: 'START'; readonly context: SequenceContext }
  | { readonly type: 'STEP_STAR'; readonly starIndex: number }
  | { readonly type: 'PROGRESS_COUNTERS'; readonly xp: number; readonly coins: number }
  | { readonly type: 'FINISH_ILLUMINATE' }
  | { readonly type: 'OPEN_RESULT_MODAL' }
  | { readonly type: 'FINISH_CELEBRATE' }
  | { readonly type: 'CONTINUE_CLICKED' }
  | { readonly type: 'NEXT_LEVEL_CLICKED' }
  | { readonly type: 'TOKENS_LANDED' }
  | { readonly type: 'FINISH_FLIGHT' }
  | { readonly type: 'FINISH_PAWN' }
  | { readonly type: 'OBJECTIVE_OPENED' }
  | { readonly type: 'SKIP' }
  | { readonly type: 'RESET' };
