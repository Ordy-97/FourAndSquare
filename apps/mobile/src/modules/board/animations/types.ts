import type { Point, Square } from '@fourandsquare/game-core';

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

export type BoardAnimation =
  PointAnimation | SquareAnimation | PointShakeAnimation | ComboAnimation;
