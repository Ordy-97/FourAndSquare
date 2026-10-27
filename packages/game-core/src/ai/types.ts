import type { Point } from '../grid/index.js';
import type { GameState } from '../turn/index.js';

export const AI_PROFILE_KEYS = [
  'beginner',
  'beginner-easy',
  'easy-beginner',
  'easy',
  'easy-moyen',
  'moyen',
  'moyen-hard',
  'hard',
] as const;

export type AiProfileKey = (typeof AI_PROFILE_KEYS)[number];

export type ConstructionStrategy =
  'random' | 'simple-alignment' | 'small-adjacent' | 'active-and-sabotage';

export interface AiProfile {
  readonly id: AiProfileKey;
  readonly name: string;
  readonly attackRate: number;
  readonly defenseRate: number;
  readonly constructionStrategy: ConstructionStrategy;
  readonly constructionRandomWeight: number;
  readonly allowForks: boolean;
  readonly forksSmallSquaresOnly: boolean;
  readonly allowCombos: boolean;
  readonly isAntiFrustrationActive: boolean;
  readonly hasPerceptionBias: boolean;
}

export interface ChooseMoveOptions {
  readonly defenseMalus?: number;
  readonly attackDelta?: number;
  readonly defenseDelta?: number;
  readonly isExtraTurn?: boolean;
}

export interface AiInstance {
  readonly profile: AiProfile;
  chooseMove(state: GameState, options?: ChooseMoveOptions): Point | null;
}
