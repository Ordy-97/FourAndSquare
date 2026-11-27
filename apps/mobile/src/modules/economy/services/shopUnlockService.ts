import { SHOP_UNLOCK_LEVEL, SHOP_UNLOCK_PREVIOUS_LEVEL } from '../config/index.js';
import type { LevelRecord } from '../model/schema.js';

export function computeIsShopUnlocked(data: {
  readonly shopUnlocked?: boolean;
  readonly completedLevels?: Record<string, LevelRecord>;
}): boolean {
  if (data.shopUnlocked) return true;
  const prev = data.completedLevels?.[String(SHOP_UNLOCK_PREVIOUS_LEVEL)];
  if (prev && prev.stars > 0) return true;
  const keys = Object.keys(data.completedLevels ?? {});
  return keys.some(
    (k) => Number(k) >= SHOP_UNLOCK_LEVEL && (data.completedLevels?.[k]?.stars ?? 0) > 0,
  );
}
