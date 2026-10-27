import type { Point } from '../grid/index.js';

export type HintIntent = 'build' | 'complete' | 'block' | 'chain' | 'best' | 'fork';

export interface HintResult {
  readonly point: Point;
  readonly reason: HintIntent;
}
