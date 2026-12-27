import type { EconomyData } from '../model/index.js';
import { calculateRegeneratedLives, getLifeRegenIntervalMs } from '../services/index.js';

export type AdsEnabledResolver = (
  completedLevels: Readonly<Record<string, { readonly stars: number } | undefined>>,
) => boolean;

let activeAdsEnabledResolver: AdsEnabledResolver = () => false;

export function setAdsEnabledResolver(resolver: AdsEnabledResolver): void {
  activeAdsEnabledResolver = resolver;
}

export function resetAdsEnabledResolver(): void {
  activeAdsEnabledResolver = () => false;
}

export function resolveLifeRegenIntervalMs(
  completedLevels: Readonly<Record<string, { readonly stars: number } | undefined>>,
): number {
  return getLifeRegenIntervalMs({
    adsEnabled: activeAdsEnabledResolver(completedLevels),
  });
}

export function computeRegen(
  data: EconomyData,
  nowMs: number,
  intervalMs?: number,
): { data: EconomyData; changed: boolean } {
  const effectiveIntervalMs = intervalMs ?? resolveLifeRegenIntervalMs(data.completedLevels);
  const regen = calculateRegeneratedLives(
    data.lives,
    data.lastLifeLostTimestamp,
    nowMs,
    effectiveIntervalMs,
  );
  if (regen.lives === data.lives && regen.lastLostTimestamp === data.lastLifeLostTimestamp) {
    return { data, changed: false };
  }
  return {
    data: { ...data, lives: regen.lives, lastLifeLostTimestamp: regen.lastLostTimestamp },
    changed: true,
  };
}
