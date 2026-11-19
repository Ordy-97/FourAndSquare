import type { LevelRecord } from '../model/schema.js';

export function computeIsShopUnlocked(data: {
  readonly shopUnlocked?: boolean;
  readonly completedLevels?: Record<string, LevelRecord>;
}): boolean {
  if (data.shopUnlocked) return true;
  const lvl22 = data.completedLevels?.['22'];
  if (lvl22 && lvl22.stars > 0) return true;
  const keys = Object.keys(data.completedLevels ?? {});
  return keys.some((k) => Number(k) >= 23 && (data.completedLevels?.[k]?.stars ?? 0) > 0);
}
