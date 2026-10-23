import type { Point } from '@fourandsquare/game-core';
import type { TutorialStep } from '../model/types.js';

export interface CoachMachineState {
  readonly steps: readonly TutorialStep[];
  readonly currentStepIndex: number;
  readonly idleElapsedMs: number;
  readonly showRing: boolean;
  readonly showBubble: boolean;
  readonly completedRecently: boolean;
  readonly shakingPoint: Point | null;
  readonly isPaused: boolean;
  readonly introBubbleKey?: string;
  readonly showIntro: boolean;
}

export type CoachMachineEvent =
  | {
      readonly type: 'INITIALIZE';
      readonly completedStepIds: readonly string[];
      readonly isIntroSeen: boolean;
      readonly initialShowRing?: boolean;
    }
  | { readonly type: 'TICK'; readonly deltaMs: number }
  | { readonly type: 'INTERACTION' }
  | { readonly type: 'PAUSE' }
  | { readonly type: 'RESUME' }
  | {
      readonly type: 'MOVE_EVALUATED';
      readonly point: Point;
      readonly isHuman: boolean;
      readonly advances: boolean;
      readonly completesStep: boolean;
    }
  | { readonly type: 'COMPLETE_FLASH_EXPIRED' };
