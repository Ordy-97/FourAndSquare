import type { EconomyData } from '../../economy/index.js';
import { calculateRegeneratedLives, resolveLifeRegenIntervalMs } from '../../economy/index.js';

export function applyEconomyRegen(
  data: EconomyData,
  nowMs: number,
  intervalMs?: number,
): EconomyData {
  const effectiveIntervalMs = intervalMs ?? resolveLifeRegenIntervalMs(data.completedLevels);
  const regen = calculateRegeneratedLives(
    data.lives,
    data.lastLifeLostTimestamp,
    nowMs,
    effectiveIntervalMs,
  );
  return {
    ...data,
    lives: regen.lives,
    lastLifeLostTimestamp: regen.lastLostTimestamp,
  };
}
