import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { resetFeatureFlagOverrides, setFeatureFlagOverride } from '../../../shared/config/index.js';
import {
  hasPromptShownInSession,
  recordSessionPrompt,
  resetSessionPrompts,
} from '../../../shared/lib/sessionPromptArbiter.js';
import {
  markStartupSplashShown,
  resetStartupSplashShown,
} from '../../../shared/startup/startupSplashState.js';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import { MINUTE_MS } from '../config/index.js';
import { DEFAULT_REWARDS_DATA } from '../model/index.js';
import {
  resetRewardsPorts,
  resetRewardsStoragePort,
  setRewardsClock,
  setRewardsStoragePort,
} from '../storage/index.js';
import { useRewardsStore } from '../store/index.js';
import { useRewardsStartupSequence } from './useRewardsStartupSequence.js';

describe('useRewardsStartupSequence', () => {
  const now = new Date(2026, 11, 22, 12, 0, 0, 0).getTime();

  beforeEach(() => {
    resetSessionPrompts();
    resetStartupSplashShown();
    markStartupSplashShown();
    setRewardsClock({ now: () => now });
    setRewardsStoragePort(createMemoryStorage());
    setFeatureFlagOverride('rewards', true);
    useRewardsStore.setState({
      ...DEFAULT_REWARDS_DATA,
      isLoaded: true,
      chests: {
        ...DEFAULT_REWARDS_DATA.chests,
        slots: [
          {
            id: 'c1',
            kind: 'bois',
            source: 'adventure',
            sourceId: 's1',
            earnedAt: now - 20 * MINUTE_MS,
            startedAt: now - 20 * MINUTE_MS,
            durationMs: 15 * MINUTE_MS,
            readyAt: now - 5 * MINUTE_MS,
          },
        ],
      },
    });
  });

  afterEach(() => {
    resetFeatureFlagOverrides();
    resetRewardsPorts();
    resetRewardsStoragePort();
    resetSessionPrompts();
    resetStartupSplashShown();
  });

  it('shows dailyGift then chestReady (max 2) and remembers later dismissal', async () => {
    const { result } = renderHook(() => useRewardsStartupSequence(true));
    expect(result.current.step).toBe('dailyGift');
    expect(hasPromptShownInSession()).toBe(true);

    act(() => result.current.dismissDailyGift());
    expect(result.current.step).toBe('chestReady');
    expect(result.current.readyChest?.id).toBe('c1');

    act(() => result.current.dismissChestReady('c1'));
    expect(result.current.step).toBe('none');
    expect(useRewardsStore.getState().chests.announcedReadyChestIds).toContain('c1');
  });

  it('stays hidden when disabled or another session prompt already ran', () => {
    const disabled = renderHook(() => useRewardsStartupSequence(false));
    expect(disabled.result.current.step).toBe('none');

    recordSessionPrompt('adsConsent');
    const blocked = renderHook(() => useRewardsStartupSequence(true));
    expect(blocked.result.current.step).toBe('none');
  });
});
