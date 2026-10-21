import { MAP_AMPLITUDE_PERCENT, MAP_CYCLE_LENGTH, MAP_NODE_STEP_Y } from '../config/index.js';
import type { LevelNodePosition } from '../model/types.js';

export function computeNodePositions(
  levelCount: number,
  stepY: number = MAP_NODE_STEP_Y,
  amplitude: number = MAP_AMPLITUDE_PERCENT,
): readonly LevelNodePosition[] {
  if (levelCount <= 0) return [];

  const positions: LevelNodePosition[] = [];
  for (let i = 0; i < levelCount; i += 1) {
    const angle = ((i % MAP_CYCLE_LENGTH) / MAP_CYCLE_LENGTH) * Math.PI * 2;
    const xPercent = Math.round(50 + amplitude * Math.sin(angle));
    const yOffsetPx = i * stepY;
    positions.push({
      levelIndex: i,
      xPercent,
      yOffsetPx,
    });
  }

  return Object.freeze(positions);
}
