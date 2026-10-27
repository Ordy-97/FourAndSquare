import type { LevelConfig } from '../../config/index.js';
import type { Point } from '../../grid/index.js';

export interface PerceptionPuzzleResult {
  readonly seed: number;
  readonly config: LevelConfig;
  readonly completionPoints: readonly Point[];
  readonly decoyPoints: readonly Point[];
  readonly largeSquareSize: number;
}
