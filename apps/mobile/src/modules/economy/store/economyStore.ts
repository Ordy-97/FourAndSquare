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
    isArenaUnlocked: data.xp >= ONLINE_UNLOCK_XP,
    isLoaded: true,
  });
}

function executeSync(ctx: StoreContext, nowMs?: number): void {
  const now = nowMs ?? getEconomyClock().now();
  const state = ctx.get();
  const current: EconomyData = {
    xp: state.xp,
    coins: state.coins,
    lives: state.lives,
    lastLifeLostTimestamp: state.lastLifeLostTimestamp,
    completedLevels: state.completedLevels,
  };
  const { data, changed } = computeRegen(current, now);
  if (!changed) return;
  ctx.set({ lives: data.lives, lastLifeLostTimestamp: data.lastLifeLostTimestamp });
  void getEconomyStorage().save(data);
}

async function executeVictory(
  ctx: StoreContext,
  level: number,
  stars: number,
  nowMs?: number,
): Promise<void> {
  const now = nowMs ?? getEconomyClock().now();
  const { data, nextLevels } = buildVictoryState(ctx.get(), level, stars, now);
  ctx.set({
    xp: data.xp,
    coins: data.coins,
    lives: data.lives,
    lastLifeLostTimestamp: data.lastLifeLostTimestamp,
    completedLevels: nextLevels,
    totalStars: calculateTotalStars(nextLevels),
    isArenaUnlocked: data.xp >= ONLINE_UNLOCK_XP,
  });
  await getEconomyStorage().save(data);
}

async function executeDefeat(ctx: StoreContext, mode: string, nowMs?: number): Promise<void> {
  const now = nowMs ?? getEconomyClock().now();
  const nextData = buildDefeatData(ctx.get(), mode, now);
  ctx.set({ lives: nextData.lives, lastLifeLostTimestamp: nextData.lastLifeLostTimestamp });
  await getEconomyStorage().save(nextData);
}

async function executeSetXp(ctx: StoreContext, xp: number): Promise<void> {
  const state = ctx.get();
  const nextData: EconomyData = {
    xp,
    coins: state.coins,
    lives: state.lives,
    lastLifeLostTimestamp: state.lastLifeLostTimestamp,
    completedLevels: state.completedLevels,
  };
  ctx.set({ xp, isArenaUnlocked: xp >= ONLINE_UNLOCK_XP });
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
    setXp: (xp: number) => executeSetXp(ctx, xp),
    toggleDevXp: async () => {
      const nextXp = ctx.get().xp >= ONLINE_UNLOCK_XP ? 0 : ONLINE_UNLOCK_XP;
      await executeSetXp(ctx, nextXp);
    },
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
    isArenaUnlocked: false,
    requiredArenaXp: ONLINE_UNLOCK_XP,
    isLoaded: false,
    ...createActions(ctx),
  };
});
