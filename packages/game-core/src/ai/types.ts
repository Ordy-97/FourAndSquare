import type { Point } from '../grid/index.js';
import type { GameState } from '../turn/index.js';

export type AiProfileKey =
  | 'beginner'
  | 'beginner-easy'
  | 'easy-beginner'
  | 'easy'
  | 'easy-moyen'
  | 'moyen'
  | 'moyen-hard'
  | 'hard';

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
  readonly isExtraTurn?: boolean;
}

export interface AiInstance {
  readonly profile: AiProfile;
  chooseMove(state: GameState, options?: ChooseMoveOptions): Point | null;
}
