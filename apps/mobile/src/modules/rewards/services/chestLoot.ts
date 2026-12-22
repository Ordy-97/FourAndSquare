import { BONUS_IDS, type BonusId, type RandomPort } from '@fourandsquare/game-core';
import { REWARDS_CONFIG, type TimedChestKind } from '../config/index.js';
import type { ChestRewardContent } from '../model/index.js';

export interface RollChestContentsInput {
  readonly kind: TimedChestKind;
  readonly unlockedBonuses: readonly BonusId[];
  readonly unownedRareFrameIds: readonly string[];
  readonly random: RandomPort;
}

function clampUnit(value: number): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  if (value >= 1) return 0.999999999;
  return value;
}

export function randomIntInclusive(min: number, max: number, random: RandomPort): number {
  if (max <= min) return min;
  const span = max - min + 1;
  return min + Math.floor(clampUnit(random.next()) * span);
}

export function resolveUnlockedBonuses(
  inventory: Partial<Record<BonusId, number>>,
  options?: { readonly shopUnlocked?: boolean },
): readonly BonusId[] {
  if (options?.shopUnlocked) return BONUS_IDS;
  const owned = BONUS_IDS.filter((id) => (inventory[id] ?? 0) > 0);
  if (owned.length > 0) return owned;
  return ['hint'];
}

function rollBonuses(
  rule: (typeof REWARDS_CONFIG.chests)[TimedChestKind],
  pool: readonly BonusId[],
  random: RandomPort,
): Partial<Record<BonusId, number>> {
  const safePool: readonly BonusId[] = pool.length > 0 ? pool : ['hint'];
  if (rule.bonusChance < 1 && clampUnit(random.next()) >= rule.bonusChance) {
    return {};
  }
  const count = randomIntInclusive(rule.minBonuses, rule.maxBonuses, random);
  const bonuses: Partial<Record<BonusId, number>> = {};
  for (let i = 0; i < count; i += 1) {
    const idx = randomIntInclusive(0, safePool.length - 1, random);
    const id = safePool[idx] ?? 'hint';
    bonuses[id] = (bonuses[id] ?? 0) + 1;
  }
  return bonuses;
}

function rollRareFrameOrFallback(
  rule: (typeof REWARDS_CONFIG.chests)[TimedChestKind],
  unownedRareFrameIds: readonly string[],
  random: RandomPort,
): { readonly frameId: string | null; readonly fallbackCoins: number } {
  if (rule.rareFrameChance <= 0) {
    return { frameId: null, fallbackCoins: 0 };
  }
  if (clampUnit(random.next()) >= rule.rareFrameChance) {
    return { frameId: null, fallbackCoins: 0 };
  }
  if (unownedRareFrameIds.length === 0) {
    return { frameId: null, fallbackCoins: rule.rareFrameFallbackCoins };
  }
  const idx = randomIntInclusive(0, unownedRareFrameIds.length - 1, random);
  return { frameId: unownedRareFrameIds[idx] ?? null, fallbackCoins: 0 };
}

export function rollChestContents(input: RollChestContentsInput): ChestRewardContent {
  const rule = REWARDS_CONFIG.chests[input.kind];
  const coins = randomIntInclusive(rule.minCoins, rule.maxCoins, input.random);
  const bonuses = rollBonuses(rule, input.unlockedBonuses, input.random);
  const lives = rule.lifeChance > 0 && clampUnit(input.random.next()) < rule.lifeChance ? 1 : 0;
  const frameRoll = rollRareFrameOrFallback(rule, input.unownedRareFrameIds, input.random);
  return {
    coins: coins + frameRoll.fallbackCoins,
    bonuses,
    lives,
    frameId: frameRoll.frameId,
    frameFallbackCoins: frameRoll.fallbackCoins,
  };
}
