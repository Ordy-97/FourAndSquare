import { create } from 'zustand';
import type { EconomyData, EconomyState } from '../model/index.js';
import {
  buildDefeatData,
  buildVictoryState,
  calculateTotalStars,
  computeRegen,
  getEconomyClock,
  getEconomyStorage,
  INITIAL_LIVES,
  ONLINE_UNLOCK_XP,
  toEconomyData,
} from './economyActions.js';

interface StoreContext {
  readonly set: (partial: Partial<EconomyState>) => void;
  readonly get: () => EconomyState;
}

async function executeLoad(set: (partial: Partial<EconomyState>) => void): Promise<void> {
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
    isArenaUnlocked: data.xp >= ONLINE_UNLOCK_XP,
    isLoaded: true,
  });
}

function executeSync(ctx: StoreContext, nowMs?: number): void {
  const now = nowMs ?? getEconomyClock().now();
  const current = toEconomyData(ctx.get());
  const { data, changed } = computeRegen(current, now);
  if (!changed) return;
  ctx.set({ lives: data.lives, lastLifeLostTimestamp: data.lastLifeLostTimestamp });
  void getEconomyStorage().save(data);
}

async function executeApplyEconomy(ctx: StoreContext, data: EconomyData): Promise<void> {
  ctx.set({
    xp: data.xp,
    coins: data.coins,
    lives: data.lives,
    lastLifeLostTimestamp: data.lastLifeLostTimestamp,
    completedLevels: data.completedLevels,
    totalStars: calculateTotalStars(data.completedLevels),
    winStreak: data.winStreak ?? 0,
    arenaUnlockSeen: data.arenaUnlockSeen ?? false,
    isArenaUnlocked: data.xp >= ONLINE_UNLOCK_XP,
  });
  await getEconomyStorage().save(data);
}

async function executeVictory(
  ctx: StoreContext,
  level: number,
  stars: number,
  nowMs?: number,
): Promise<void> {
  const now = nowMs ?? getEconomyClock().now();
  const { data } = buildVictoryState(toEconomyData(ctx.get()), level, stars, now);
  await executeApplyEconomy(ctx, data);
}

async function executeDefeat(ctx: StoreContext, mode: string, nowMs?: number): Promise<void> {
  const now = nowMs ?? getEconomyClock().now();
  const nextData = buildDefeatData(toEconomyData(ctx.get()), mode, now);
  await executeApplyEconomy(ctx, nextData);
}

async function executeSetXp(ctx: StoreContext, xp: number): Promise<void> {
  const nextData = toEconomyData(ctx.get(), { xp });
  ctx.set({ xp, isArenaUnlocked: xp >= ONLINE_UNLOCK_XP });
  await getEconomyStorage().save(nextData);
}

async function executeMarkArenaUnlockSeen(ctx: StoreContext): Promise<void> {
  const nextData = toEconomyData(ctx.get(), { arenaUnlockSeen: true });
  ctx.set({ arenaUnlockSeen: true });
  await getEconomyStorage().save(nextData);
}

async function executeReset(set: (partial: Partial<EconomyState>) => void): Promise<void> {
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
    isArenaUnlocked: false,
    isLoaded: true,
  });
}

function createActions(ctx: StoreContext) {
  return {
    load: () => executeLoad(ctx.set),
    syncLives: (now?: number) => executeSync(ctx, now),
    recordVictory: (lvl: number, stars: number, now?: number) =>
      executeVictory(ctx, lvl, stars, now),
    recordDefeat: (mode: string, now?: number) => executeDefeat(ctx, mode, now),
    markArenaUnlockSeen: () => executeMarkArenaUnlockSeen(ctx),
    setXp: (xp: number) => executeSetXp(ctx, xp),
    applyEconomyData: (data: EconomyData) => executeApplyEconomy(ctx, data),
    toggleDevXp: async () => {
      const nextXp = ctx.get().xp >= ONLINE_UNLOCK_XP ? 0 : ONLINE_UNLOCK_XP;
      await executeSetXp(ctx, nextXp);
    },
    setDisplayOverrides: (overrides: { readonly coins?: number; readonly stars?: number } | null) =>
      ctx.set({ displayOverrides: overrides }),
    reset: () => executeReset(ctx.set),
  };
}

export const useEconomyStore = create<EconomyState>((set, get) => {
  const ctx: StoreContext = { set, get };
  return {
    xp: 0,
    coins: 0,
    lives: INITIAL_LIVES,
    totalStars: 0,
    lastLifeLostTimestamp: null,
    completedLevels: {},
    winStreak: 0,
    arenaUnlockSeen: false,
    isArenaUnlocked: false,
    requiredArenaXp: ONLINE_UNLOCK_XP,
    isLoaded: false,
    displayOverrides: null,
    ...createActions(ctx),
  };
});
