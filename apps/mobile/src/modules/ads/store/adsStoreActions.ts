import { hasPromptShownInSession } from '../../../shared/lib/sessionPromptArbiter.js';
import {
  type AdsGateDecision,
  type AdsProgressSnapshot,
  type AdsState,
  type ConsentState,
  type MaybeShowInterstitialInput,
  type RewardedAdKind,
} from '../model/index.js';
import {
  canOfferRewarded,
  canShowInterstitial,
  isAdsUnlocked,
  normalizeAdsStateForDay,
  recordAdventureLevelPlayed,
  recordInterstitialShown,
  recordRewardedShown,
  syncUnlockState,
} from '../services/adsGate.js';
import { resolveAdsPort } from '../services/resolveAdsPort.js';
import { getAdsClock, getAdsStorage } from '../storage/adsStorage.js';

export interface AdsStoreState {
  readonly isLoaded: boolean;
  readonly adsState: AdsState;
  readonly consentState: ConsentState | null;
  readonly rewardedReady: boolean;
  readonly rewardedLoading: boolean;
  readonly sessionLevelsPlayed: number;
  load(): Promise<void>;
  prepareConsent(): Promise<ConsentState>;
  showPrivacyOptions(): Promise<void>;
  syncUnlock(progress: AdsProgressSnapshot): Promise<void>;
  preloadRewarded(): Promise<boolean>;
  recordLevelPlayed(progress: AdsProgressSnapshot): Promise<void>;
  offerRewarded(
    kind: RewardedAdKind,
    progress: AdsProgressSnapshot,
  ): Promise<{ rewarded: boolean }>;
  maybeShowInterstitial(
    input: MaybeShowInterstitialInput,
    progress: AdsProgressSnapshot,
  ): Promise<{ shown: boolean; reason?: string }>;
  reset(): Promise<void>;
}

export interface AdsStoreCtx {
  readonly get: () => AdsStoreState;
  readonly set: (partial: Partial<AdsStoreState>) => void;
}

export async function runLoadAds(ctx: AdsStoreCtx): Promise<void> {
  const loaded = await getAdsStorage().load();
  const normalized = normalizeAdsStateForDay(loaded, getAdsClock().now());
  ctx.set({ adsState: normalized, isLoaded: true });
}

export async function runPrepareConsent(ctx: AdsStoreCtx): Promise<ConsentState> {
  const consent = await resolveAdsPort().prepareConsent();
  ctx.set({ consentState: consent });
  return consent;
}

export async function runSyncUnlock(
  ctx: AdsStoreCtx,
  progress: AdsProgressSnapshot,
): Promise<void> {
  const next = syncUnlockState(ctx.get().adsState, progress, getAdsClock().now());
  if (next === ctx.get().adsState) return;
  ctx.set({ adsState: next });
  await getAdsStorage().save(next);
}

export async function runPreloadRewarded(ctx: AdsStoreCtx): Promise<boolean> {
  const port = resolveAdsPort();
  if (!port.isAvailable() || !port.canRequestAds()) return false;
  if (ctx.get().rewardedReady) return true;
  if (ctx.get().rewardedLoading) return false;

  ctx.set({ rewardedLoading: true });
  try {
    const loaded = await port.loadRewarded();
    ctx.set({ rewardedReady: loaded, rewardedLoading: false });
    return loaded;
  } catch {
    ctx.set({ rewardedReady: false, rewardedLoading: false });
    return false;
  }
}

export async function runRecordLevelPlayed(
  ctx: AdsStoreCtx,
  progress: AdsProgressSnapshot,
): Promise<void> {
  const unlocked = isAdsUnlocked(progress);
  const nextState = recordAdventureLevelPlayed(ctx.get().adsState, unlocked, getAdsClock().now());
  ctx.set({
    adsState: nextState,
    sessionLevelsPlayed: ctx.get().sessionLevelsPlayed + 1,
  });
  await getAdsStorage().save(nextState);
}

export async function runOfferRewarded(
  ctx: AdsStoreCtx,
  kind: RewardedAdKind,
  progress: AdsProgressSnapshot,
): Promise<{ rewarded: boolean }> {
  const port = resolveAdsPort();
  const unlocked = isAdsUnlocked(progress);
  const now = getAdsClock().now();
  const gate = canOfferRewarded(kind, ctx.get().adsState, now, {
    isAvailable: port.isAvailable(),
    isUnlocked: unlocked,
  });
  if (!gate.ok || !port.canRequestAds()) return { rewarded: false };

  const ready = ctx.get().rewardedReady ? true : await runPreloadRewarded(ctx);
  if (!ready) return { rewarded: false };

  ctx.set({ rewardedReady: false });
  const placement = kind === 'lives' ? 'rewarded_lives' : 'rewarded_double_coins';
  const result = await port.showRewarded(placement);
  if (!result.rewarded) {
    void runPreloadRewarded(ctx);
    return { rewarded: false };
  }

  const nextState = recordRewardedShown(kind, ctx.get().adsState, getAdsClock().now());
  ctx.set({ adsState: nextState });
  await getAdsStorage().save(nextState);
  void runPreloadRewarded(ctx);
  return { rewarded: true };
}

export async function runMaybeShowInterstitial(
  ctx: AdsStoreCtx,
  input: MaybeShowInterstitialInput,
  progress: AdsProgressSnapshot,
): Promise<{ shown: boolean; reason?: string }> {
  const port = resolveAdsPort();
  const state = ctx.get();
  const decision: AdsGateDecision = canShowInterstitial(
    {
      isAvailable: port.isAvailable(),
      isUnlocked: isAdsUnlocked(progress),
      isAdventure: input.isAdventure,
      isFirstLevelOfSession: input.isFirstLevelOfSession ?? state.sessionLevelsPlayed <= 1,
      otherPromptShown: input.otherPromptShown ?? hasPromptShownInSession(),
    },
    state.adsState,
    getAdsClock().now(),
  );
  if (!decision.ok) return { shown: false, reason: decision.reason };
  if (!port.canRequestAds()) return { shown: false, reason: 'notAvailable' };

  const loaded = await port.loadInterstitial();
  if (!loaded) return { shown: false, reason: 'notAvailable' };

  const result = await port.showInterstitial();
  if (!result.shown) return { shown: false, reason: 'notAvailable' };

  const nextState = recordInterstitialShown(ctx.get().adsState, getAdsClock().now());
  ctx.set({ adsState: nextState });
  await getAdsStorage().save(nextState);
  return { shown: true };
}
