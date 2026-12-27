// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { analyticsService } from '../../../services/analyticsService.js';
import { holdOverlaySlotIfFree, resetOverlaySlots } from '../../../shared/lib/overlaySlot.js';
import {
  recordSessionPrompt,
  resetSessionPrompts,
} from '../../../shared/lib/sessionPromptArbiter.js';
import { clearBackHandlersForTest, runTopBackHandler } from '../../../shared/navigation/index.js';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import { getBoardAudio } from '../../board/index.js';
import { createDefaultAdsState, type AdsPort, type AdsState } from '../model/index.js';
import { toLocalDayKey } from '../services/adsGate.js';
import { resetAdsPort, setAdsPortForTest } from '../services/resolveAdsPort.js';
import {
  resetAdsClockPort,
  resetAdsStoragePort,
  setAdsClockPort,
  setAdsStoragePort,
} from '../storage/adsStorage.js';
import { useAdsStore } from './adsStore.js';

const NOW = new Date(2026, 11, 26, 14, 0, 0).getTime();
const UNLOCKED = { completedLevels: { '6': { stars: 3 } } };
const makeState = (o: Partial<AdsState> = {}): AdsState => ({
  ...createDefaultAdsState(toLocalDayKey(NOW)),
  unlockedAt: NOW - 600_000,
  levelsPlayedSinceUnlock: 3,
  levelsSinceLastInterstitial: 3,
  ...o,
});
const makePort = (o: Partial<AdsPort> = {}): AdsPort => ({
  isAvailable: () => true,
  prepareConsent: vi
    .fn()
    .mockResolvedValue({ status: 'obtained', canRequestAds: true, privacyOptionsRequired: false }),
  canRequestAds: () => true,
  showPrivacyOptions: vi.fn().mockResolvedValue(undefined),
  loadRewarded: vi.fn().mockResolvedValue(true),
  showRewarded: vi.fn().mockResolvedValue({ rewarded: true }),
  loadInterstitial: vi.fn().mockResolvedValue(true),
  showInterstitial: vi.fn().mockResolvedValue({ shown: true }),
  onPaidEvent: () => () => undefined,
  ...o,
});

describe('adsInterstitialActions', () => {
  beforeEach(async () => {
    vi.restoreAllMocks();
    vi.useRealTimers();
    resetSessionPrompts();
    resetOverlaySlots();
    clearBackHandlersForTest();
    setAdsStoragePort(createMemoryStorage());
    setAdsClockPort({ now: () => NOW });
    await useAdsStore.getState().reset();
    useAdsStore.setState({
      isLoaded: true,
      adsState: makeState(),
      interstitialReady: true,
      sessionLevelsPlayed: 3,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    resetAdsPort();
    resetAdsStoragePort();
    resetAdsClockPort();
    resetSessionPrompts();
    resetOverlaySlots();
    clearBackHandlersForTest();
  });

  it('tracks every rejection reason except locked', async () => {
    setAdsPortForTest(makePort());
    const trackSpy = vi.spyOn(analyticsService, 'track');

    expect(
      await useAdsStore
        .getState()
        .maybeShowInterstitial({ mode: 'adventure', levelId: 'level-5' }, { completedLevels: {} }),
    ).toEqual({ shown: false, reason: 'locked' });
    expect(trackSpy).not.toHaveBeenCalled();

    expect(
      await useAdsStore.getState().maybeShowInterstitial({ mode: 'arena', levelId: 'x' }, UNLOCKED),
    ).toEqual({ shown: false, reason: 'notAdventure' });
    expect(trackSpy).toHaveBeenCalledWith({
      eventName: 'ad_interstitial_skipped',
      properties: { reason: 'notAdventure' },
    });

    recordSessionPrompt('push');
    expect(
      await useAdsStore.getState().maybeShowInterstitial({ mode: 'adventure' }, UNLOCKED),
    ).toEqual({ shown: false, reason: 'otherPromptShown' });
    resetSessionPrompts();

    const release = holdOverlaySlotIfFree('discovery');
    expect(
      await useAdsStore.getState().maybeShowInterstitial({ mode: 'adventure' }, UNLOCKED),
    ).toEqual({ shown: false, reason: 'otherPromptShown' });
    release();

    const checks: ReadonlyArray<readonly [Partial<AdsState>, boolean, string]> = [
      [{ levelsPlayedSinceUnlock: 2, levelsSinceLastInterstitial: 2 }, false, 'notEnoughLevels'],
      [{ lastInterstitialAt: NOW - 239_000 }, false, 'tooSoon'],
      [{ lastRewardedAt: NOW - 299_000 }, false, 'afterRewarded'],
      [{ dailyCounts: { ...makeState().dailyCounts, interstitials: 6 } }, false, 'dailyCap'],
      [{}, true, 'firstLevelOfSession'],
    ];
    for (const [override, isFirst, expectedReason] of checks) {
      useAdsStore.setState({ adsState: makeState(override) });
      expect(
        await useAdsStore
          .getState()
          .maybeShowInterstitial({ mode: 'adventure', isFirstLevelOfSession: isFirst }, UNLOCKED),
      ).toEqual({ shown: false, reason: expectedReason });
    }
  });

  it('skips cleanly when load exceeds 2s timeout or consent denies ads', async () => {
    vi.useFakeTimers();
    const trackSpy = vi.spyOn(analyticsService, 'track');
    setAdsPortForTest(makePort({ canRequestAds: () => false }));
    expect(
      await useAdsStore.getState().maybeShowInterstitial({ mode: 'adventure' }, UNLOCKED),
    ).toEqual({ shown: false, reason: 'notAvailable' });

    useAdsStore.setState({ interstitialReady: false, interstitialLoading: false });
    setAdsPortForTest(makePort({ loadInterstitial: () => new Promise<boolean>(() => undefined) }));
    const promise = useAdsStore.getState().maybeShowInterstitial({ mode: 'adventure' }, UNLOCKED);
    await vi.advanceTimersByTimeAsync(2050);
    expect(await promise).toEqual({ shown: false, reason: 'notAvailable' });
    expect(trackSpy).toHaveBeenCalledWith({
      eventName: 'ad_interstitial_skipped',
      properties: { reason: 'notAvailable' },
    });
  });

  it('pauses audio, traps back button, detects backgrounding, tracks shown, and preloads next', async () => {
    let resolveShow!: (v: { shown: boolean }) => void;
    const loadInterstitial = vi.fn().mockResolvedValue(true);
    const showInterstitial = vi.fn(
      () =>
        new Promise<{ shown: boolean }>((r) => {
          resolveShow = r;
        }),
    );
    setAdsPortForTest(makePort({ loadInterstitial, showInterstitial }));
    const audio = getBoardAudio();
    const suspendSpy = vi.spyOn(audio, 'suspendForBackground');
    const resumeSpy = vi.spyOn(audio, 'resumeFromBackground');
    const trackSpy = vi.spyOn(analyticsService, 'track');

    const pending = useAdsStore
      .getState()
      .maybeShowInterstitial({ mode: 'adventure', levelId: 'level-9' }, UNLOCKED);
    await vi.waitFor(() => expect(showInterstitial).toHaveBeenCalledTimes(1));

    expect(suspendSpy).toHaveBeenCalledTimes(1);
    expect(runTopBackHandler()).toBe(true);
    Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
    resolveShow({ shown: true });

    const res = await pending;
    Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true });
    expect(res).toEqual({ shown: true, backgrounded: true });
    expect(runTopBackHandler()).toBe(false);
    expect(resumeSpy).toHaveBeenCalledTimes(1);
    expect(useAdsStore.getState().adsState.levelsSinceLastInterstitial).toBe(0);
    expect(useAdsStore.getState().adsState.dailyCounts.interstitials).toBe(1);
    expect(loadInterstitial).toHaveBeenCalledTimes(1);
    expect(trackSpy).toHaveBeenCalledWith({
      eventName: 'ad_interstitial_shown',
      properties: { levelId: 'level-9', levelsSinceLast: 3 },
    });
  });
});
