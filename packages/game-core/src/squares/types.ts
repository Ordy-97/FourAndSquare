import type { SquareSizesConfig } from '../config/index.js';
import type { PlayerId, Point } from '../grid/index.js';

export interface Square {
  readonly key: string;
  readonly topLeft: Point;
  readonly size: number;
  readonly corners: readonly [Point, Point, Point, Point];
  readonly completedBy: PlayerId;
  readonly isTilted?: boolean;
  readonly counted?: boolean;
}

export interface DetectSquaresOptions {
  readonly existingSquares?: readonly Square[];
  readonly pointToHit?: Point | null;
  readonly allowTilted?: boolean;
  readonly squareSizes?: SquareSizesConfig;
}
