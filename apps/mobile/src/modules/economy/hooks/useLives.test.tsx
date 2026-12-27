import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import { resetAdsPort, setAdsPortForTest, type AdsPort } from '../../ads/index.js';
import { setEconomyClock, setEconomyStoragePort, useEconomyStore, useLives } from '../index.js';

function createAvailableAdsPort(): AdsPort {
  return {
    isAvailable: () => true,
    prepareConsent: async () => ({
      status: 'obtained',
      canRequestAds: true,
      privacyOptionsRequired: false,
    }),
    canRequestAds: () => true,
    showPrivacyOptions: async () => undefined,
    loadRewarded: async () => true,
    showRewarded: async () => ({ rewarded: true }),
    loadInterstitial: async () => true,
    showInterstitial: async () => ({ shown: true }),
    onPaidEvent: () => () => undefined,
  };
}

describe('useLives variable regen interval', () => {
  let nowMs = 1_000_000;

  beforeEach(async () => {
    nowMs = 1_000_000;
    resetAdsPort();
    setEconomyStoragePort(createMemoryStorage());
    setEconomyClock({ now: () => nowMs });
    await useEconomyStore.getState().reset();
  });

  afterEach(() => {
    resetAdsPort();
  });

  it('stays at 5 min on web/PWA even after chapter 1 is completed', () => {
    useEconomyStore.setState({
      lives: 3,
      lastLifeLostTimestamp: nowMs,
      completedLevels: { '6': { stars: 3 } },
    });

    const { result } = renderHook(() => useLives());
    expect(result.current.formattedCountdown).toBe('05:00');
    expect(result.current.formattedFullRecharge).toBe('10:00');
  });

  it('stays at 5 min in chapter 1 on Android with ads flag', () => {
    setAdsPortForTest(createAvailableAdsPort());
    useEconomyStore.setState({
      lives: 4,
      lastLifeLostTimestamp: nowMs,
      completedLevels: { '5': { stars: 2 } },
    });

    const { result } = renderHook(() => useLives());
    expect(result.current.formattedCountdown).toBe('05:00');
    expect(result.current.formattedFullRecharge).toBe('05:00');
  });

  it('switches an in-progress recharge from 5 min to 15 min when chapter 1 unlocks', () => {
    setAdsPortForTest(createAvailableAdsPort());
    const lostAt = nowMs;
    useEconomyStore.setState({
      lives: 4,
      lastLifeLostTimestamp: lostAt,
      completedLevels: { '5': { stars: 2 } },
    });

    const { result } = renderHook(() => useLives());
    expect(result.current.formattedCountdown).toBe('05:00');

    // 3 minutes elapse -> 2 min left under 5 min interval
    nowMs += 3 * 60 * 1000;
    act(() => {
      useEconomyStore.setState({
        completedLevels: { '5': { stars: 2 }, '6': { stars: 1 } },
      });
    });

    // Timestamp untouched -> 12:00 remaining under 15 min interval
    expect(useEconomyStore.getState().lastLifeLostTimestamp).toBe(lostAt);
    expect(result.current.lives).toBe(4);
    expect(result.current.formattedCountdown).toBe('12:00');
    expect(result.current.formattedFullRecharge).toBe('12:00');
  });

  it('formats full recharge above one hour when multiple lives are missing at 15 min', () => {
    setAdsPortForTest(createAvailableAdsPort());
    useEconomyStore.setState({
      lives: 0,
      lastLifeLostTimestamp: nowMs,
      completedLevels: { '6': { stars: 1 } },
    });

    const { result } = renderHook(() => useLives());
    expect(result.current.formattedCountdown).toBe('15:00');
    expect(result.current.formattedFullRecharge).toBe('1h 15m');
  });
});
