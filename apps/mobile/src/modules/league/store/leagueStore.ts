import { create } from 'zustand';
import { getParisWeekInfo, type LeagueActionType } from '@fourandsquare/game-core';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { useAccountStore } from '../../account/index.js';
import {
  DEFAULT_LEAGUE_LOCAL_DATA,
  type LeagueDashboard,
  type LeagueLocalData,
  type LeaguePendingResult,
} from '../model/schema.js';
import type { LeaguePort } from '../services/leaguePort.js';
import { enqueueLeagueItem, flushLeagueQueue } from '../services/leagueQueueService.js';
import {
  applyDashboardPostEffects,
  emitLeagueResultViewed,
} from '../services/leagueSyncService.js';
import { supabaseLeagueAdapter } from '../services/supabaseLeagueAdapter.js';
import { getLeagueStorage } from '../storage/leagueStorage.js';

export interface LeagueStoreState {
  readonly data: LeagueLocalData;
  readonly isLoaded: boolean;
  readonly isLoading: boolean;
  readonly hasError: boolean;
  load: () => Promise<void>;
  refreshDashboard: () => Promise<void>;
  recordAction: (
    actionType: LeagueActionType,
    clientEventId: string,
    roomId?: string | null,
  ) => Promise<void>;
  acknowledgePendingResult: () => Promise<void>;
  reset: () => Promise<void>;
}

type StoreSet = (p: Partial<LeagueStoreState>) => void;
type StoreGet = () => LeagueStoreState;

let activePort: LeaguePort = supabaseLeagueAdapter;

export function setLeaguePortForTest(port: LeaguePort | null): void {
  activePort = port ?? supabaseLeagueAdapter;
}

function isOnline(): boolean {
  return typeof navigator === 'undefined' ? true : navigator.onLine;
}

async function syncOnlineState(prev: LeagueLocalData, set: StoreSet): Promise<void> {
  if (!isOnline() || !useAccountStore.getState().session) return;
  const weekKey = getParisWeekInfo(Date.now()).weekKey;
  const flushed = await flushLeagueQueue(prev.queue, activePort, weekKey);
  let nextData: LeagueLocalData = {
    ...prev,
    queue: [...flushed.remainingQueue],
    hasPlayedWeek: prev.hasPlayedWeek || flushed.hadSuccess,
  };
  const dashboard: LeagueDashboard | null = await activePort.fetchDashboard();
  if (dashboard) {
    nextData = await applyDashboardPostEffects(nextData, dashboard, flushed.joinedWeekKey);
    set({ hasError: false });
  } else {
    set({ hasError: true });
  }
  await getLeagueStorage().save(nextData);
  set({ data: nextData });
}

async function runRefresh(set: StoreSet, get: StoreGet): Promise<void> {
  if (!isFeatureEnabled('league') || !isFeatureEnabled('account')) return;
  set({ isLoading: true });
  try {
    const current = get().isLoaded ? get().data : await getLeagueStorage().load();
    await syncOnlineState(current, set);
  } finally {
    set({ isLoading: false });
  }
}

async function runRecordAction(
  params: {
    readonly actionType: LeagueActionType;
    readonly clientEventId: string;
    readonly roomId: string | null;
  },
  set: StoreSet,
  get: StoreGet,
): Promise<void> {
  if (!isFeatureEnabled('league') || !isFeatureEnabled('account')) return;
  const base = get().isLoaded ? get().data : await getLeagueStorage().load();
  const weekKey = getParisWeekInfo(Date.now()).weekKey;
  const nextQueue = enqueueLeagueItem(base.queue, {
    clientEventId: params.clientEventId,
    actionType: params.actionType,
    weekKey,
    roomId: params.roomId,
    createdAtMs: Date.now(),
  });
  const nextData: LeagueLocalData = { ...base, hasPlayedWeek: true, queue: [...nextQueue] };
  await getLeagueStorage().save(nextData);
  set({ data: nextData, isLoaded: true });
  await syncOnlineState(nextData, set);
}

async function runAckResult(set: StoreSet, get: StoreGet): Promise<void> {
  const { data } = get();
  const pending: LeaguePendingResult | null = data.cachedDashboard?.pendingResult ?? null;
  if (!pending) return;
  emitLeagueResultViewed(pending);
  await activePort.acknowledgeResult(pending.memberId);
  if (!data.cachedDashboard) return;
  const nextData: LeagueLocalData = {
    ...data,
    cachedDashboard: { ...data.cachedDashboard, pendingResult: null },
  };
  await getLeagueStorage().save(nextData);
  set({ data: nextData });
}

export const useLeagueStore = create<LeagueStoreState>((set, get) => ({
  data: DEFAULT_LEAGUE_LOCAL_DATA,
  isLoaded: false,
  isLoading: false,
  hasError: false,
  async load() {
    const loaded = await getLeagueStorage().load();
    set({ data: loaded, isLoaded: true });
    if (isFeatureEnabled('league') && isFeatureEnabled('account')) await runRefresh(set, get);
  },
  refreshDashboard: () => runRefresh(set, get),
  recordAction: (actionType, clientEventId, roomId = null) =>
    runRecordAction({ actionType, clientEventId, roomId }, set, get),
  acknowledgePendingResult: () => runAckResult(set, get),
  async reset() {
    await getLeagueStorage().reset();
    set({ data: DEFAULT_LEAGUE_LOCAL_DATA, isLoaded: true, isLoading: false, hasError: false });
  },
}));
