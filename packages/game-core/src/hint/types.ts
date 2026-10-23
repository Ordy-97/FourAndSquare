import type { Point } from '../grid/index.js';

export type HintIntent = 'build' | 'complete' | 'block' | 'chain' | 'best';

export interface HintResult {
  readonly point: Point;
  readonly reason: HintIntent;
}
