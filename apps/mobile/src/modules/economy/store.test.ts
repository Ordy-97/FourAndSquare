import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createMemoryStorage } from '../../shared/storage/index.js';
import { resetAdsPort, setAdsPortForTest, type AdsPort } from '../ads/index.js';
import { setEconomyClock, setEconomyStoragePort, useEconomyStore } from './index.js';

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

describe('Economy Store and Persistence', () => {
  let memory: ReturnType<typeof createMemoryStorage>;
  let simulatedTime = 1000000;

  beforeEach(() => {
    simulatedTime = 1000000;
    memory = createMemoryStorage();
    setEconomyStoragePort(memory);
    setEconomyClock({
      now(): number {
        return simulatedTime;
      },
    });
    resetAdsPort();
  });

  afterEach(() => {
    resetAdsPort();
  });

  it('persists victory data and survives page reload', async () => {
    const store = useEconomyStore.getState();
    await store.reset();

    await store.recordVictory(1, 3);
    expect(useEconomyStore.getState().xp).toBe(10);
    expect(useEconomyStore.getState().coins).toBe(100);
    expect(useEconomyStore.getState().totalStars).toBe(3);

    useEconomyStore.setState({ isLoaded: false, xp: 0, coins: 0, totalStars: 0 });
    await useEconomyStore.getState().load();

    expect(useEconomyStore.getState().xp).toBe(10);
    expect(useEconomyStore.getState().coins).toBe(100);
    expect(useEconomyStore.getState().totalStars).toBe(3);
  });

  it('rewards XP and coins on first win only, preserves best stars', async () => {
    const store = useEconomyStore.getState();
    await store.reset();

    await store.recordVictory(2, 2);
    expect(useEconomyStore.getState().xp).toBe(20);
    expect(useEconomyStore.getState().coins).toBe(100);
    expect(useEconomyStore.getState().totalStars).toBe(2);

    await store.recordVictory(2, 1);
    expect(useEconomyStore.getState().xp).toBe(20);
    expect(useEconomyStore.getState().coins).toBe(100);
    expect(useEconomyStore.getState().totalStars).toBe(2);

    await store.recordVictory(2, 3);
    expect(useEconomyStore.getState().xp).toBe(20);
    expect(useEconomyStore.getState().coins).toBe(100);
    expect(useEconomyStore.getState().totalStars).toBe(3);
  });

  it('loses life on adventure defeat and regenerates after 5 min by default', async () => {
    const store = useEconomyStore.getState();
    await store.reset();
    expect(store.lives).toBe(5);

    await store.recordDefeat('adventure');
    expect(useEconomyStore.getState().lives).toBe(4);

    simulatedTime += 2.5 * 60 * 1000;
    store.syncLives();
    expect(useEconomyStore.getState().lives).toBe(4);

    simulatedTime += 2.5 * 60 * 1000;
    store.syncLives();
    expect(useEconomyStore.getState().lives).toBe(5);
  });

  it('uses 15 min regeneration when ads are available and chapter 1 is completed', async () => {
    setAdsPortForTest(createAvailableAdsPort());
    const store = useEconomyStore.getState();
    await store.reset();
    await store.recordVictory(6, 2);

    await store.recordDefeat('adventure');
    expect(useEconomyStore.getState().lives).toBe(4);

    simulatedTime += 6 * 60 * 1000;
    store.syncLives();
    expect(useEconomyStore.getState().lives).toBe(4);

    simulatedTime += 9 * 60 * 1000;
    store.syncLives();
    expect(useEconomyStore.getState().lives).toBe(5);
  });

  it('switches an in-progress recharge from 5 min to 15 min on chapter 1 unlock without losing timestamp', async () => {
    setAdsPortForTest(createAvailableAdsPort());
    const store = useEconomyStore.getState();
    await store.reset();

    const lostAt = simulatedTime;
    await store.recordDefeat('adventure');
    expect(useEconomyStore.getState().lives).toBe(4);
    expect(useEconomyStore.getState().lastLifeLostTimestamp).toBe(lostAt);

    // 3 min elapsed (under 5 min) -> beat level 6 to unlock ads
    simulatedTime += 3 * 60 * 1000;
    await store.recordVictory(6, 3);
    expect(useEconomyStore.getState().lives).toBe(4);
    expect(useEconomyStore.getState().lastLifeLostTimestamp).toBe(lostAt);

    // At 6 min total, still 4 lives because interval is now 15 min
    simulatedTime += 3 * 60 * 1000;
    store.syncLives();
    expect(useEconomyStore.getState().lives).toBe(4);

    // At 15 min total, regenerates to 5 lives
    simulatedTime += 9 * 60 * 1000;
    store.syncLives();
    expect(useEconomyStore.getState().lives).toBe(5);
    expect(useEconomyStore.getState().lastLifeLostTimestamp).toBeNull();
  });

  it('tracks win streak (+1 on victory, 0 on defeat) and arenaUnlockSeen marker', async () => {
    const store = useEconomyStore.getState();
    await store.reset();
    expect(useEconomyStore.getState().winStreak).toBe(0);
    expect(useEconomyStore.getState().arenaUnlockSeen).toBe(false);

    await store.recordVictory(1, 3);
    expect(useEconomyStore.getState().winStreak).toBe(1);

    await store.recordVictory(2, 2);
    expect(useEconomyStore.getState().winStreak).toBe(2);

    await store.recordDefeat('adventure');
    expect(useEconomyStore.getState().winStreak).toBe(0);

    await store.markArenaUnlockSeen();
    expect(useEconomyStore.getState().arenaUnlockSeen).toBe(true);

    useEconomyStore.setState({ isLoaded: false, winStreak: 0, arenaUnlockSeen: false });
    await useEconomyStore.getState().load();
    expect(useEconomyStore.getState().arenaUnlockSeen).toBe(true);
  });
});
