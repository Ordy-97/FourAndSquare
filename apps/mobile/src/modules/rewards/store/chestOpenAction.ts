import { analyticsService } from '../../../services/analyticsService.js';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { getCosmeticsService } from '../../cosmetics/index.js';
import { useEconomyStore } from '../../economy/index.js';
import type { ChestItem, OpenedChestResult } from '../model/index.js';
import {
  advanceChestQueue,
  isChestReady,
  removeOpenedChest,
  resolveUnlockedBonuses,
  rollChestContents,
} from '../services/index.js';
import { getRewardsClock, getRewardsRandom } from '../storage/index.js';
import type { RewardsActionContext } from './chestActions.js';

async function resolveUnownedRareFrameIds(): Promise<readonly string[]> {
  if (!isFeatureEnabled('cosmetics')) return [];
  const svc = getCosmeticsService();
  const owned = await svc.listOwned('frame');
  const ownedIds = new Set(owned.map((entry) => entry.item.id));
  return svc
    .getCatalog()
    .filter((item) => item.type === 'frame' && item.rarity === 'rare' && !ownedIds.has(item.id))
    .map((item) => item.id);
}

async function grantOpenedLoot(
  target: ChestItem,
  chestId: string,
  contents: OpenedChestResult['contents'],
): Promise<void> {
  await useEconomyStore.getState().creditReward({
    coins: contents.coins,
    bonuses: contents.bonuses,
    lives: contents.lives,
    source: `chest:${target.kind}:${chestId}`,
  });
  if (contents.frameId && isFeatureEnabled('cosmetics')) {
    await getCosmeticsService().grantCosmetic(contents.frameId, 'chest');
  }
  analyticsService.track({
    eventName: 'reward_chest_opened',
    properties: { kind: target.kind, coins: contents.coins },
  });
}

export async function executeOpenChest(
  ctx: RewardsActionContext,
  chestId: string,
): Promise<OpenedChestResult | null> {
  const nowMs = getRewardsClock().now();
  const current = ctx.getData();
  const advanced = advanceChestQueue(current.chests, nowMs);
  const existing = advanced.recentOpenedResults.find((r) => r.chestId === chestId);
  if (existing || advanced.openedChestIds.includes(chestId)) return existing ?? null;
  const target = advanced.slots.find((c) => c.id === chestId);
  if (!target || !isChestReady(target, nowMs)) return null;

  const eco = useEconomyStore.getState();
  const unlockedBonuses = resolveUnlockedBonuses(eco.bonusInventory, {
    shopUnlocked: eco.shopUnlocked,
  });
  const unownedRareFrameIds = target.kind === 'or' ? await resolveUnownedRareFrameIds() : [];
  const contents = rollChestContents({
    kind: target.kind,
    unlockedBonuses,
    unownedRareFrameIds,
    random: getRewardsRandom(),
  });
  const openedResult: OpenedChestResult = { chestId, kind: target.kind, openedAt: nowMs, contents };
  await ctx.saveData({
    ...current,
    chests: removeOpenedChest(advanced, chestId, openedResult, nowMs),
  });
  await grantOpenedLoot(target, chestId, contents);
  return openedResult;
}
