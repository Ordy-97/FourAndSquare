import { analyticsService } from '../../../services/analyticsService.js';
import { hasPendingOverlaySlots } from '../../../shared/lib/overlaySlot.js';
import { hasPromptShownInSession } from '../../../shared/lib/sessionPromptArbiter.js';
import { registerBackHandler } from '../../../shared/navigation/index.js';
import { ADS_CONFIG } from '../config/adsConfig.js';
import type {
  AdsGateRejectionReason,
  AdsProgressSnapshot,
  MaybeShowInterstitialInput,
} from '../model/index.js';
import { pauseAudioForAd, resumeAudioAfterAd } from '../services/adAudioBridge.js';
import { withTimeout } from '../services/adMobShowHelpers.js';
import {
  canShowInterstitial,
  isAdsUnlocked,
  recordInterstitialShown,
} from '../services/adsGate.js';
import { resolveAdsPort } from '../services/resolveAdsPort.js';
import { getAdsClock, getAdsStorage } from '../storage/adsStorage.js';
import type { AdsStoreCtx } from './adsStoreActions.js';

export interface InterstitialOutcome {
  readonly shown: boolean;
  readonly reason?: string;
  readonly backgrounded?: boolean;
}

export function trackInterstitialSkipped(reason: AdsGateRejectionReason): void {
  if (reason === 'locked') return;
  analyticsService.track({ eventName: 'ad_interstitial_skipped', properties: { reason } });
}

function buildSkipped(reason: AdsGateRejectionReason, backgrounded = false): InterstitialOutcome {
  trackInterstitialSkipped(reason);
  return backgrounded ? { shown: false, reason, backgrounded: true } : { shown: false, reason };
}

export async function runPreloadInterstitial(ctx: AdsStoreCtx): Promise<boolean> {
  const port = resolveAdsPort();
  if (!port.isAvailable() || !port.canRequestAds()) return false;
  if (ctx.get().interstitialReady) return true;
  if (ctx.get().interstitialLoading) return false;
  ctx.set({ interstitialLoading: true });
  try {
    const loaded = await withTimeout(
      port.loadInterstitial(),
      ADS_CONFIG.interstitial.loadTimeoutMs,
    );
    ctx.set({ interstitialReady: loaded, interstitialLoading: false });
    return loaded;
  } catch {
    ctx.set({ interstitialReady: false, interstitialLoading: false });
    return false;
  }
}

async function ensureInterstitialReady(ctx: AdsStoreCtx): Promise<boolean> {
  if (ctx.get().interstitialReady) return true;
  if (ctx.get().interstitialLoading) {
    try {
      const ok = await withTimeout(
        resolveAdsPort().loadInterstitial(),
        ADS_CONFIG.interstitial.loadTimeoutMs,
      );
      ctx.set({ interstitialReady: ok, interstitialLoading: false });
      return ok;
    } catch {
      ctx.set({ interstitialReady: false, interstitialLoading: false });
      return false;
    }
  }
  return runPreloadInterstitial(ctx);
}

function attachBackgroundTracker(): {
  readonly wasBackgrounded: () => boolean;
  readonly dispose: () => void;
} {
  let backgrounded = false;
  if (typeof document === 'undefined') {
    return { wasBackgrounded: () => false, dispose: () => undefined };
  }
  const onVis = () => {
    if (document.visibilityState === 'hidden') backgrounded = true;
  };
  document.addEventListener('visibilitychange', onVis);
  return {
    wasBackgrounded: () => backgrounded,
    dispose: () => document.removeEventListener('visibilitychange', onVis),
  };
}

async function showTrackedInterstitial(
  ctx: AdsStoreCtx,
  levelId?: string,
): Promise<InterstitialOutcome> {
  const levelsSinceLast = ctx.get().adsState.levelsSinceLastInterstitial;
  ctx.set({ interstitialReady: false, interstitialShowing: true });
  const unregisterBack = registerBackHandler('ads-interstitial-active', () => true);
  const bg = attachBackgroundTracker();
  const audioSnap = pauseAudioForAd();
  let shown = false;
  try {
    shown = (await resolveAdsPort().showInterstitial()).shown;
  } catch {
    shown = false;
  } finally {
    resumeAudioAfterAd(audioSnap);
    unregisterBack();
    bg.dispose();
    ctx.set({ interstitialShowing: false });
  }
  if (!shown) {
    void runPreloadInterstitial(ctx);
    return buildSkipped('notAvailable', bg.wasBackgrounded());
  }
  const nextState = recordInterstitialShown(ctx.get().adsState, getAdsClock().now());
  ctx.set({ adsState: nextState });
  await getAdsStorage().save(nextState);
  analyticsService.track({
    eventName: 'ad_interstitial_shown',
    properties: { levelId: levelId ?? null, levelsSinceLast },
  });
  void runPreloadInterstitial(ctx);
  return bg.wasBackgrounded() ? { shown: true, backgrounded: true } : { shown: true };
}

export async function runMaybeShowInterstitial(
  ctx: AdsStoreCtx,
  input: MaybeShowInterstitialInput,
  progress: AdsProgressSnapshot,
  ensureReady: () => Promise<void>,
): Promise<InterstitialOutcome> {
  if (ctx.get().interstitialShowing) return { shown: false, reason: 'notAvailable' };
  const port = resolveAdsPort();
  if (port.isAvailable()) await ensureReady();

  const state = ctx.get();
  const isAdventure =
    input.mode !== undefined ? input.mode === 'adventure' : Boolean(input.isAdventure);
  const otherPromptShown =
    Boolean(input.otherPromptShown) || hasPromptShownInSession() || hasPendingOverlaySlots();
  const decision = canShowInterstitial(
    {
      isAvailable: port.isAvailable(),
      isUnlocked: isAdsUnlocked(progress),
      isAdventure,
      isFirstLevelOfSession: input.isFirstLevelOfSession ?? state.sessionLevelsPlayed <= 1,
      otherPromptShown,
    },
    state.adsState,
    getAdsClock().now(),
  );
  if (!decision.ok) return buildSkipped(decision.reason);
  if (!port.canRequestAds()) return buildSkipped('notAvailable');
  const loaded = await ensureInterstitialReady(ctx);
  if (!loaded) return buildSkipped('notAvailable');
  return showTrackedInterstitial(ctx, input.levelId);
}
