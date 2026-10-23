import type { EconomyData } from '../../economy/index.js';
import { calculateRegeneratedLives } from '../../economy/index.js';

export function applyEconomyRegen(data: EconomyData, nowMs: number): EconomyData {
  const regen = calculateRegeneratedLives(data.lives, data.lastLifeLostTimestamp, nowMs);
  return {
    ...data,
    lives: regen.lives,
    lastLifeLostTimestamp: regen.lastLostTimestamp,
  };
}
