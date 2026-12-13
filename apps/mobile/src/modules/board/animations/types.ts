import type { PlayerId, Point, Square, TacticalMoveType } from '@fourandsquare/game-core';

export interface PointAnimation {
  readonly type: 'point_placed';
  readonly point: Point;
  readonly startMs: number;
  readonly durationMs: number;
}

export interface SquareAnimation {
  readonly type: 'square_formed';
  readonly square: Square;
  readonly startMs: number;
  readonly durationMs: number;
}

export interface PointShakeAnimation {
  readonly type: 'point_shake';
  readonly point: Point;
  readonly startMs: number;
  readonly durationMs: number;
}

export interface ComboAnimation {
  readonly type: 'combo_indicator';
  readonly square: Square;
  readonly count: number;
  readonly startMs: number;
  readonly durationMs: number;
}

export interface TacticalLabelAnimation {
  readonly type: 'tactical_label';
  readonly point: Point;
  readonly labelType: TacticalMoveType;
  readonly player: PlayerId;
  readonly startMs: number;
  readonly durationMs: number;
}

export interface SquareSizeLabelAnimation {
  readonly type: 'square_size_label';
  readonly square: Square;
  readonly startMs: number;
  readonly durationMs: number;
}

export interface GoldSquareLabelAnimation {
  readonly type: 'gold_bonus_label';
  readonly square: Square;
  readonly startMs: number;
  readonly durationMs: number;
}

export interface ReactionLabelAnimation {
  readonly type: 'reaction_label';
  readonly point: Point;
  readonly text: string;
  readonly kind: string;
  readonly tone?: 'primary' | 'secondary' | 'success' | 'warning';
  readonly startMs: number;
  readonly durationMs: number;
}

export type BoardAnimation =
  | PointAnimation
  | SquareAnimation
  | PointShakeAnimation
  | ComboAnimation
  | TacticalLabelAnimation
  | SquareSizeLabelAnimation
  | GoldSquareLabelAnimation
  | ReactionLabelAnimation;
