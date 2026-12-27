import { afterEach, describe, expect, it } from 'vitest';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import { ADS_STORAGE_KEY } from '../config/adsConfig.js';
import { createDefaultAdsState } from '../model/index.js';
import { getAdsStorage, resetAdsStoragePort, setAdsStoragePort } from './adsStorage.js';

describe('adsStorage', () => {
  afterEach(() => {
    resetAdsStoragePort();
  });

  it('persists versioned ads state under fourandsquare:ads:v1', async () => {
    const memory = createMemoryStorage();
    setAdsStoragePort(memory);
    const sample = {
      ...createDefaultAdsState('2026-06-10'),
      dailyCounts: {
        rewardedLives: 2,
        rewardedDoubleCoins: 1,
        rewardedTotal: 3,
        interstitials: 1,
      },
      lastInterstitialAt: 1000,
      lastRewardedAt: 2000,
      levelsPlayedSinceUnlock: 4,
      levelsSinceLastInterstitial: 1,
      unlockedAt: 500,
    };

    await getAdsStorage().save(sample);
    const raw = await memory.getItem(ADS_STORAGE_KEY);
    expect(raw).not.toBeNull();
    expect(JSON.parse(raw ?? '{}')).toEqual({ version: 1, data: sample });
    expect(await getAdsStorage().load()).toEqual(sample);
  });

  it('falls back to default state on corrupted payload', async () => {
    const memory = createMemoryStorage();
    setAdsStoragePort(memory);
    await memory.setItem(ADS_STORAGE_KEY, JSON.stringify({ version: 1, data: { bad: true } }));
    expect(await getAdsStorage().load()).toEqual(createDefaultAdsState(''));
  });
});
