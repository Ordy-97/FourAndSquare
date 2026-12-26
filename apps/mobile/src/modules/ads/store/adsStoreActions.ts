import type {
  AdsProgressSnapshot,
  AdsState,
  ConsentState,
  MaybeShowInterstitialInput,
  RewardedAdKind,
} from '../model/index.js';
import {
  isAdsUnlocked,
  normalizeAdsStateForDay,
  recordAdventureLevelPlayed,
  syncUnlockState,
} from '../services/adsGate.js';
import { resolveAdsPort } from '../services/resolveAdsPort.js';
import { getAdsClock, getAdsStorage } from '../storage/adsStorage.js';
import type { InterstitialOutcome } from './adsInterstitialActions.js';
import {
  runWatchRewarded,
  type WatchRewardedInput,
  type WatchRewardedResult,
} from './adsRewardedActions.js';

export type {
  WatchRewardedInput,
  WatchRewardedResult,
  WatchRewardedStatus,
} from './adsRewardedActions.js';
export type { InterstitialOutcome } from './adsInterstitialActions.js';

export interface SyncUnlockOptions {
  readonly countSessionLevel?: boolean;
}

export interface AdsStoreState {
  readonly isLoaded: boolean;
  readonly adsState: AdsState;
  readonly consentState: ConsentState | null;
  readonly rewardedReady: boolean;
  readonly rewardedLoading: boolean;
  readonly rewardedShowing: boolean;
  readonly rewardedUnavailable: boolean;
  readonly interstitialReady: boolean;
  readonly interstitialLoading: boolean;
  readonly interstitialShowing: boolean;
  readonly sessionLevelsPlayed: number;
  load(): Promise<void>;
  prepareConsent(): Promise<ConsentState>;
  showPrivacyOptions(): Promise<void>;
  syncUnlock(progress: AdsProgressSnapshot, options?: SyncUnlockOptions): Promise<void>;
  preloadRewarded(): Promise<boolean>;
  preloadInterstitial(): Promise<boolean>;
  recordLevelPlayed(progress: AdsProgressSnapshot): Promise<void>;
  watchRewarded(input: WatchRewardedInput): Promise<WatchRewardedResult>;
  offerRewarded(
    kind: RewardedAdKind,
    progress: AdsProgressSnapshot,
  ): Promise<{ rewarded: boolean }>;
  maybeShowInterstitial(
    input: MaybeShowInterstitialInput,
    progress: AdsProgressSnapshot,
  ): Promise<InterstitialOutcome>;
  reset(): Promise<void>;
}

export interface AdsStoreCtx {
  readonly get: () => AdsStoreState;
  readonly set: (partial: Partial<AdsStoreState>) => void;
}

let pendingStateOp: Promise<void> = Promise.resolve();

export function resetAdsPendingStateOp(): void {
  pendingStateOp = Promise.resolve();
}

function enqueueStateOp(task: () => Promise<void>): Promise<void> {
  const next = pendingStateOp.then(task, task);
  pendingStateOp = next;
  return next;
}

export async function runLoadAds(ctx: AdsStoreCtx): Promise<void> {
  const loaded = await getAdsStorage().load();
  const normalized = normalizeAdsStateForDay(loaded, getAdsClock().now());
  ctx.set({ adsState: normalized, isLoaded: true });
}

export async function ensureAdsLoaded(ctx: AdsStoreCtx): Promise<void> {
  await pendingStateOp;
  if (!ctx.get().isLoaded) await runLoadAds(ctx);
}

export async function runPrepareConsent(ctx: AdsStoreCtx): Promise<ConsentState> {
  const consent = await resolveAdsPort().prepareConsent();
  ctx.set({ consentState: consent });
  return consent;
}

export function runSyncUnlock(
  ctx: AdsStoreCtx,
  progress: AdsProgressSnapshot,
  options?: SyncUnlockOptions,
): Promise<void> {
  if (options?.countSessionLevel) {
    ctx.set({ sessionLevelsPlayed: ctx.get().sessionLevelsPlayed + 1 });
  }
  return enqueueStateOp(async () => {
    if (!ctx.get().isLoaded) await runLoadAds(ctx);
    const next = syncUnlockState(ctx.get().adsState, progress, getAdsClock().now());
    if (next === ctx.get().adsState) return;
    ctx.set({ adsState: next });
    await getAdsStorage().save(next);
  });
}

export async function runPreloadRewarded(ctx: AdsStoreCtx): Promise<boolean> {
  const port = resolveAdsPort();
  if (!port.isAvailable()) return false;
  if (!port.canRequestAds()) {
    ctx.set({ rewardedReady: false, rewardedLoading: false, rewardedUnavailable: true });
    return false;
  }
  if (ctx.get().rewardedReady) return true;
  if (ctx.get().rewardedLoading) return false;
  ctx.set({ rewardedLoading: true });
  try {
    const loaded = await port.loadRewarded();
    ctx.set({ rewardedReady: loaded, rewardedLoading: false, rewardedUnavailable: !loaded });
    return loaded;
  } catch {
    ctx.set({ rewardedReady: false, rewardedLoading: false, rewardedUnavailable: true });
    return false;
  }
}

export function runRecordLevelPlayed(
  ctx: AdsStoreCtx,
  progress: AdsProgressSnapshot,
): Promise<void> {
  ctx.set({ sessionLevelsPlayed: ctx.get().sessionLevelsPlayed + 1 });
  return enqueueStateOp(async () => {
    if (!ctx.get().isLoaded) await runLoadAds(ctx);
    const unlocked = isAdsUnlocked(progress);
    const nextState = recordAdventureLevelPlayed(ctx.get().adsState, unlocked, getAdsClock().now());
    ctx.set({ adsState: nextState });
    await getAdsStorage().save(nextState);
  });
}

export async function runOfferRewarded(
  ctx: AdsStoreCtx,
  kind: RewardedAdKind,
  progress: AdsProgressSnapshot,
): Promise<{ rewarded: boolean }> {
  const placement = kind === 'lives' ? 'rewarded_lives' : 'rewarded_double_coins';
  const result = await runWatchRewarded(
    ctx,
    { gateKind: kind, placement, progress },
    runPreloadRewarded,
  );
  return { rewarded: result.status === 'rewarded' };
}
