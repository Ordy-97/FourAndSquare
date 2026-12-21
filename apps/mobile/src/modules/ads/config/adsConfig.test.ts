import { describe, expect, it } from 'vitest';
import {
  ADMOB_TEST_INTERSTITIAL_ID,
  ADMOB_TEST_REWARDED_ID,
  ADS_CONFIG,
  resolveAdUnitIds,
  resolveTestingDevices,
} from './adsConfig.js';

describe('adsConfig', () => {
  it('exposes the expected single-source configuration values', () => {
    expect(ADS_CONFIG.unlockAfterChapterId).toBe('chapter-1');
    expect(ADS_CONFIG.unlockAfterLevelId).toBe('level-6');
    expect(ADS_CONFIG.unlockAfterLevelNumber).toBe(6);
    expect(ADS_CONFIG.rewarded).toEqual({
      livesPerDay: 5,
      doubleCoinsPerDay: 6,
      totalPerDay: 12,
    });
    expect(ADS_CONFIG.interstitial).toEqual({
      firstAfterLevelsPlayed: 3,
      everyLevelsPlayed: 3,
      minIntervalMs: 240_000,
      graceAfterRewardedMs: 300_000,
      maxPerDay: 6,
      loadTimeoutMs: 2000,
    });
  });

  it('forces Google public test ad unit IDs in DEV even when prod IDs are provided', () => {
    const ids = resolveAdUnitIds(
      {
        VITE_ADMOB_REWARDED_ID: 'ca-app-pub-111/222',
        VITE_ADMOB_INTERSTITIAL_ID: 'ca-app-pub-111/333',
      },
      true,
    );
    expect(ids).toEqual({
      rewarded: ADMOB_TEST_REWARDED_ID,
      interstitial: ADMOB_TEST_INTERSTITIAL_ID,
    });
  });

  it('uses trimmed production IDs outside DEV and falls back to test IDs when missing', () => {
    expect(
      resolveAdUnitIds(
        {
          VITE_ADMOB_REWARDED_ID: '  ca-app-pub-111/222  ',
          VITE_ADMOB_INTERSTITIAL_ID: '   ',
        },
        false,
      ),
    ).toEqual({
      rewarded: 'ca-app-pub-111/222',
      interstitial: ADMOB_TEST_INTERSTITIAL_ID,
    });
    expect(resolveAdUnitIds({}, false)).toEqual({
      rewarded: ADMOB_TEST_REWARDED_ID,
      interstitial: ADMOB_TEST_INTERSTITIAL_ID,
    });
  });

  it('parses comma-separated testing devices safely', () => {
    expect(resolveTestingDevices({})).toEqual([]);
    expect(resolveTestingDevices({ VITE_ADMOB_TEST_DEVICES: ' , ' })).toEqual([]);
    expect(resolveTestingDevices({ VITE_ADMOB_TEST_DEVICES: ' dev-1, dev-2 ,dev-3 ' })).toEqual([
      'dev-1',
      'dev-2',
      'dev-3',
    ]);
  });
});
