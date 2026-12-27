import type { AdsProgressSnapshot, RewardedAdKind } from '../model/index.js';
import { pauseAudioForAd, resumeAudioAfterAd } from '../services/adAudioBridge.js';
import { canOfferRewarded, isAdsUnlocked, recordRewardedShown } from '../services/adsGate.js';
import { resolveAdsPort } from '../services/resolveAdsPort.js';
import { getAdsClock, getAdsStorage } from '../storage/adsStorage.js';
import type { AdsStoreCtx } from './adsStoreActions.js';

export type WatchRewardedStatus =
  'rewarded' | 'dismissed' | 'unavailable' | 'dailyCap' | 'locked' | 'busy';

export interface WatchRewardedInput {
  readonly gateKind: RewardedAdKind;
  readonly placement: string;
  readonly progress: AdsProgressSnapshot;
  readonly onStarted?: () => void;
}

export interface WatchRewardedResult {
  readonly status: WatchRewardedStatus;
}

async function ensureRewardedLoaded(
  ctx: AdsStoreCtx,
  preload: (ctx: AdsStoreCtx) => Promise<boolean>,
): Promise<boolean> {
  if (ctx.get().rewardedReady) return true;
  if (ctx.get().rewardedLoading) {
    try {
      const ok = await resolveAdsPort().loadRewarded();
      ctx.set({ rewardedReady: ok, rewardedLoading: false, rewardedUnavailable: !ok });
      return ok;
    } catch {
      ctx.set({ rewardedReady: false, rewardedLoading: false, rewardedUnavailable: true });
      return false;
    }
  }
  return preload(ctx);
}

function checkWatchPreconditions(
  ctx: AdsStoreCtx,
  input: WatchRewardedInput,
): WatchRewardedStatus | null {
  if (ctx.get().rewardedShowing) return 'busy';
  const port = resolveAdsPort();
  const unlocked = isAdsUnlocked(input.progress);
  const gate = canOfferRewarded(input.gateKind, ctx.get().adsState, getAdsClock().now(), {
    isAvailable: port.isAvailable(),
    isUnlocked: unlocked,
  });
  if (!gate.ok) {
    if (gate.reason === 'dailyCap') return 'dailyCap';
    return gate.reason === 'locked' ? 'locked' : 'unavailable';
  }
  if (!port.canRequestAds()) {
    ctx.set({ rewardedUnavailable: true });
    return 'unavailable';
  }
  return null;
}

async function playAndRecordRewarded(
  ctx: AdsStoreCtx,
  input: WatchRewardedInput,
  preload: (ctx: AdsStoreCtx) => Promise<boolean>,
): Promise<WatchRewardedResult> {
  const ready = await ensureRewardedLoaded(ctx, preload);
  if (!ready) {
    ctx.set({ rewardedUnavailable: true });
    return { status: 'unavailable' };
  }
  ctx.set({ rewardedReady: false, rewardedUnavailable: false });
  input.onStarted?.();
  const audioSnap = pauseAudioForAd();
  let result: { readonly rewarded: boolean };
  try {
    result = await resolveAdsPort().showRewarded(input.placement);
  } finally {
    resumeAudioAfterAd(audioSnap);
  }
  if (!result.rewarded) {
    void preload(ctx);
    return { status: 'dismissed' };
  }
  const nextState = recordRewardedShown(input.gateKind, ctx.get().adsState, getAdsClock().now());
  ctx.set({ adsState: nextState });
  await getAdsStorage().save(nextState);
  void preload(ctx);
  return { status: 'rewarded' };
}

export async function runWatchRewarded(
  ctx: AdsStoreCtx,
  input: WatchRewardedInput,
  preload: (ctx: AdsStoreCtx) => Promise<boolean>,
): Promise<WatchRewardedResult> {
  const blocked = checkWatchPreconditions(ctx, input);
  if (blocked) return { status: blocked };

  ctx.set({ rewardedShowing: true });
  try {
    return await playAndRecordRewarded(ctx, input, preload);
  } catch {
    ctx.set({ rewardedUnavailable: true });
    return { status: 'unavailable' };
  } finally {
    ctx.set({ rewardedShowing: false });
  }
}
