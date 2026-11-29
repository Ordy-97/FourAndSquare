import { defaultBonusInventory, type EconomyData, type EconomyState } from '../model/index.js';
import { computeIsShopUnlocked } from '../services/index.js';
import {
  buildDefeatData,
  buildVictoryState,
  calculateTotalStars,
  computeIsArenaUnlocked,
  computeRegen,
  getEconomyClock,
  getEconomyStorage,
  INITIAL_LIVES,
  toEconomyData,
} from './economyActions.js';

export interface StoreContext {
  readonly set: (partial: Partial<EconomyState>) => void;
  readonly get: () => EconomyState;
}

export async function executeLoad(set: (partial: Partial<EconomyState>) => void): Promise<void> {
  const loaded = await getEconomyStorage().load();
  const now = getEconomyClock().now();
  const { data, changed } = computeRegen(loaded, now);
  if (changed) await getEconomyStorage().save(data);
  set({
    xp: data.xp,
    coins: data.coins,
    lives: data.lives,
    totalStars: calculateTotalStars(data.completedLevels),
    lastLifeLostTimestamp: data.lastLifeLostTimestamp,
    completedLevels: data.completedLevels,
    winStreak: data.winStreak ?? 0,
    arenaUnlockSeen: data.arenaUnlockSeen ?? false,
    bonusInventory: data.bonusInventory ?? { ...defaultBonusInventory },
    giftedLevelsCredited: data.giftedLevelsCredited ?? [],
    claimedAttemptIds: data.claimedAttemptIds ?? [],
    claimedChests: data.claimedChests ?? [],
    shopUnlocked: data.shopUnlocked ?? false,
    isShopUnlocked: computeIsShopUnlocked(data),
    isArenaUnlocked: computeIsArenaUnlocked(data.xp, data.completedLevels),
    isLoaded: true,
  });
}

export function executeSync(ctx: StoreContext, nowMs?: number): void {
  const now = nowMs ?? getEconomyClock().now();
  const current = toEconomyData(ctx.get());
  const { data, changed } = computeRegen(current, now);
  if (!changed) return;
  ctx.set({ lives: data.lives, lastLifeLostTimestamp: data.lastLifeLostTimestamp });
  void getEconomyStorage().save(data);
}

export async function executeApplyEconomy(ctx: StoreContext, data: EconomyData): Promise<void> {
  ctx.set({
    xp: data.xp,
    coins: data.coins,
    lives: data.lives,
    lastLifeLostTimestamp: data.lastLifeLostTimestamp,
    completedLevels: data.completedLevels,
    totalStars: calculateTotalStars(data.completedLevels),
    winStreak: data.winStreak ?? 0,
    arenaUnlockSeen: data.arenaUnlockSeen ?? false,
    bonusInventory: data.bonusInventory ?? { ...defaultBonusInventory },
    giftedLevelsCredited: data.giftedLevelsCredited ?? [],
    claimedAttemptIds: data.claimedAttemptIds ?? [],
    claimedChests: data.claimedChests ?? [],
    shopUnlocked: data.shopUnlocked ?? false,
    isShopUnlocked: computeIsShopUnlocked(data),
    isArenaUnlocked: computeIsArenaUnlocked(data.xp, data.completedLevels),
  });
  await getEconomyStorage().save(data);
}

export async function executeVictory(
  ctx: StoreContext,
  level: number,
  stars: number,
  nowMs?: number,
): Promise<void> {
  const now = nowMs ?? getEconomyClock().now();
  const { data } = buildVictoryState(toEconomyData(ctx.get()), level, stars, now);
  await executeApplyEconomy(ctx, data);
}

export async function executeDefeat(
  ctx: StoreContext,
  mode: string,
  nowMs?: number,
): Promise<void> {
  const now = nowMs ?? getEconomyClock().now();
  const nextData = buildDefeatData(toEconomyData(ctx.get()), mode, now);
  await executeApplyEconomy(ctx, nextData);
}

export async function executeSetXp(ctx: StoreContext, xp: number): Promise<void> {
  const isArenaUnlocked = computeIsArenaUnlocked(xp, ctx.get().completedLevels);
  const nextData = toEconomyData(ctx.get(), { xp });
  ctx.set({ xp, isArenaUnlocked });
  await getEconomyStorage().save(nextData);
}

export async function executeSyncArenaWallet(
  ctx: StoreContext,
  coins: number,
  xp: number,
): Promise<void> {
  const safeCoins = Math.max(0, Math.floor(coins));
  const safeXp = Math.max(ctx.get().xp, Math.floor(xp));
  const nextData = toEconomyData(ctx.get(), { coins: safeCoins, xp: safeXp });
  await executeApplyEconomy(ctx, nextData);
}

export async function executeMarkArenaUnlockSeen(ctx: StoreContext): Promise<void> {
  const nextData = toEconomyData(ctx.get(), { arenaUnlockSeen: true });
  ctx.set({ arenaUnlockSeen: true });
  await getEconomyStorage().save(nextData);
}

export async function executeReset(set: (partial: Partial<EconomyState>) => void): Promise<void> {
  await getEconomyStorage().reset();
  set({
    xp: 0,
    coins: 0,
    lives: INITIAL_LIVES,
    totalStars: 0,
    lastLifeLostTimestamp: null,
    completedLevels: {},
    winStreak: 0,
    arenaUnlockSeen: false,
    bonusInventory: { ...defaultBonusInventory },
    giftedLevelsCredited: [],
    claimedAttemptIds: [],
    claimedChests: [],
    shopUnlocked: false,
    isShopUnlocked: false,
    isArenaUnlocked: false,
    isLoaded: true,
  });
}
