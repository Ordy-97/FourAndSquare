import type { LevelConfig } from '@fourandsquare/game-core';
import type { VisualObjectiveType } from './types.js';

function resolveCustomObjectiveType(config: LevelConfig): VisualObjectiveType | null {
  const customType = config.objective?.type;
  if (customType) return customType;
  if (config.capture !== undefined) return 'capture';
  if (config.shape !== undefined) return 'shape';
  if (config.doubleSquare !== undefined) return 'doubleSquare';
  if (config.survive !== undefined) return 'survive';
  return null;
}

export function resolveObjectiveType(config: LevelConfig): VisualObjectiveType {
  const custom = resolveCustomObjectiveType(config);
  if (custom) return custom;
  if (config.victoryCondition === 'fat' || config.mode === 'fat') return 'fat';
  if (config.victoryCondition === 'maxSquares') return 'maxSquares';
  if (config.victoryCondition === 'noConcede') return 'noConcede';
  return 'targetScore';
}
