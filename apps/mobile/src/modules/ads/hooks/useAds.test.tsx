import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import { resetSessionPrompts } from '../../../shared/lib/sessionPromptArbiter.js';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import { useEconomyStore } from '../../economy/index.js';
import type { AdsPort } from '../model/index.js';
import { resetAdsPort, setAdsPortForTest } from '../services/resolveAdsPort.js';
import {
  resetAdsClockPort,
  resetAdsStoragePort,
  setAdsClockPort,
  setAdsStoragePort,
} from '../storage/adsStorage.js';
import { useAdsStore } from '../store/adsStore.js';
import { useAds } from './useAds.js';

function createFakePort(): AdsPort {
  return {
    isAvailable: () => true,
    prepareConsent: vi.fn().mockResolvedValue({
      status: 'obtained',
      canRequestAds: true,
      privacyOptionsRequired: true,
      formShown: false,
    }),
    canRequestAds: () => true,
    showPrivacyOptions: vi.fn().mockResolvedValue(undefined),
    loadRewarded: vi.fn().mockResolvedValue(true),
    showRewarded: vi.fn().mockResolvedValue({ rewarded: true }),
    loadInterstitial: vi.fn().mockResolvedValue(true),
    showInterstitial: vi.fn().mockResolvedValue({ shown: true }),
    onPaidEvent: () => () => undefined,
  };
}

describe('useAds', () => {
  beforeEach(async () => {
    resetSessionPrompts();
    setAdsStoragePort(createMemoryStorage());
    setAdsClockPort({ now: () => new Date(2026, 6, 1, 12, 0, 0).getTime() });
    await useAdsStore.getState().reset();
    useEconomyStore.setState({ completedLevels: { '6': { stars: 2 } } });
  });

  afterEach(() => {
    resetAdsPort();
    resetAdsStoragePort();
    resetAdsClockPort();
  });

  it('preloads rewarded video once unlocked and updates counters on offer/interstitial', async () => {
    const port = createFakePort();
    setAdsPortForTest(port);

    const { result } = renderHook(() => useAds());
    await waitFor(() => expect(result.current.rewardedReady).toBe(true));
    expect(result.current.isAvailable).toBe(true);
    expect(result.current.isUnlocked).toBe(true);
    expect(port.loadRewarded).toHaveBeenCalledTimes(1);

    await act(async () => {
      const outcome = await result.current.offerRewarded('lives');
      expect(outcome).toEqual({ rewarded: true });
    });
    expect(useAdsStore.getState().adsState.dailyCounts.rewardedLives).toBe(1);

    await act(async () => {
      await result.current.recordLevelPlayed();
      await result.current.recordLevelPlayed();
      await result.current.recordLevelPlayed();
      const blocked = await result.current.maybeShowInterstitial({ isAdventure: true });
      expect(blocked).toEqual({ shown: false, reason: 'afterRewarded' });
    });

    setAdsClockPort({ now: () => new Date(2026, 6, 1, 12, 10, 0).getTime() });
    await act(async () => {
      const shown = await result.current.maybeShowInterstitial({ isAdventure: true });
      expect(shown).toEqual({ shown: true });
    });
    expect(useAdsStore.getState().adsState.dailyCounts.interstitials).toBe(1);
  });
});
