// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Capacitor } from '@capacitor/core';
import {
  DOMAIN_MIGRATION_BANNER_COOLDOWN_MS,
  DOMAIN_MIGRATION_BANNER_DISMISSED_KEY,
  buildTargetDomainRestoreUrl,
  isLegacyWebDomain,
  markDomainMigrationBannerDismissed,
  shouldShowDomainMigrationBanner,
} from './domainMigrationBannerPolicy.js';

describe('domainMigrationBannerPolicy', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('detects legacy vercel domain only on non-native web', () => {
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(false);
    expect(isLegacyWebDomain('four-and-square.vercel.app')).toBe(true);
    expect(isLegacyWebDomain('FOUR-AND-SQUARE.VERCEL.APP')).toBe(true);
    expect(isLegacyWebDomain('fourandsquare.fr')).toBe(false);
    expect(isLegacyWebDomain('localhost')).toBe(false);

    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true);
    expect(isLegacyWebDomain('four-and-square.vercel.app')).toBe(false);
  });

  it('enforces cooldown after dismissal', () => {
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(false);
    expect(
      shouldShowDomainMigrationBanner({
        hostname: 'four-and-square.vercel.app',
        nowMs: 1_000_000,
      }),
    ).toBe(true);

    markDomainMigrationBannerDismissed(1_000_000);
    expect(localStorage.getItem(DOMAIN_MIGRATION_BANNER_DISMISSED_KEY)).toBe('1000000');

    expect(
      shouldShowDomainMigrationBanner({
        hostname: 'four-and-square.vercel.app',
        nowMs: 1_000_000 + DOMAIN_MIGRATION_BANNER_COOLDOWN_MS - 1,
      }),
    ).toBe(false);

    expect(
      shouldShowDomainMigrationBanner({
        hostname: 'four-and-square.vercel.app',
        nowMs: 1_000_000 + DOMAIN_MIGRATION_BANNER_COOLDOWN_MS,
      }),
    ).toBe(true);
  });

  it('builds restore URL on fourandsquare.fr', () => {
    expect(buildTargetDomainRestoreUrl()).toBe('https://fourandsquare.fr/');
    expect(buildTargetDomainRestoreUrl('AB2C3D')).toBe('https://fourandsquare.fr/?restore=AB2C3D');
  });
});
