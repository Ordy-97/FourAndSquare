import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  noopAnalyticsAdsAdapter,
  resetAnalyticsAdsPort,
  resolveAnalyticsAdsPort,
  setAnalyticsAdsPortForTest,
} from './metaAnalyticsAdapter.js';
import { evaluateMetaConsent, hasTcfPurposeConsent } from './metaConsent.js';
import { syncMetaAnalyticsConsent } from './metaEventsBridge.js';
import type { AnalyticsAdsPort, TcfConsentSnapshot } from '../model/index.js';

function makeMetaPort(tcf: TcfConsentSnapshot): AnalyticsAdsPort {
  return {
    isAvailable: () => true,
    getTcfConsent: vi.fn().mockResolvedValue(tcf),
    enable: vi.fn().mockResolvedValue(true),
    disable: vi.fn().mockResolvedValue(undefined),
    logEvent: vi.fn().mockResolvedValue(undefined),
    logAdImpression: vi.fn().mockResolvedValue(undefined),
  };
}

describe('noopAnalyticsAdsAdapter & resolveAnalyticsAdsPort', () => {
  afterEach(() => {
    resetAnalyticsAdsPort();
  });

  it('defaults to noop adapter on web/PWA/tests and never throws', async () => {
    const port = resolveAnalyticsAdsPort();
    expect(port).toBe(noopAnalyticsAdsAdapter);
    expect(port.isAvailable()).toBe(false);
    expect(await port.getTcfConsent()).toEqual({ gdprApplies: null, purposeConsents: '' });
    expect(await port.enable()).toBe(false);
    await expect(port.disable()).resolves.toBeUndefined();
    await expect(port.logEvent('fb_mobile_tutorial_completion')).resolves.toBeUndefined();
    await expect(port.logAdImpression({ format: 'rewarded' })).resolves.toBeUndefined();
  });
});

describe('TCF consent evaluation for Meta SDK', () => {
  afterEach(() => {
    resetAnalyticsAdsPort();
  });

  it('checks 1-indexed TCF purpose bits accurately', () => {
    expect(hasTcfPurposeConsent('1000001', 1)).toBe(true);
    expect(hasTcfPurposeConsent('1000001', 7)).toBe(true);
    expect(hasTcfPurposeConsent('1000000', 7)).toBe(false);
    expect(hasTcfPurposeConsent('0000001', 1)).toBe(false);
    expect(hasTcfPurposeConsent('', 1)).toBe(false);
  });

  it('evaluates gdprApplies, TCF purposes 1 & 7, unknown, and opt-out', () => {
    expect(evaluateMetaConsent({ gdprApplies: 0, purposeConsents: '' })).toEqual({
      allowed: true,
      reason: 'gdpr_not_applicable',
    });
    expect(evaluateMetaConsent({ gdprApplies: 1, purposeConsents: '1000001' })).toEqual({
      allowed: true,
      reason: 'tcf_purposes_granted',
    });
    expect(evaluateMetaConsent({ gdprApplies: 1, purposeConsents: '1000000' })).toEqual({
      allowed: false,
      reason: 'tcf_purposes_missing',
    });
    expect(evaluateMetaConsent({ gdprApplies: 1, purposeConsents: '0000001' })).toEqual({
      allowed: false,
      reason: 'tcf_purposes_missing',
    });
    expect(evaluateMetaConsent({ gdprApplies: 1, purposeConsents: '' })).toEqual({
      allowed: false,
      reason: 'tcf_purposes_missing',
    });
    expect(evaluateMetaConsent({ gdprApplies: null, purposeConsents: '1111111' })).toEqual({
      allowed: false,
      reason: 'tcf_unknown',
    });
    expect(evaluateMetaConsent({ gdprApplies: 0, purposeConsents: '1111111' }, true)).toEqual({
      allowed: false,
      reason: 'opted_out',
    });
  });

  it('calls enable() when allowed and disable() when denied in syncMetaAnalyticsConsent', async () => {
    const allowedPort = makeMetaPort({ gdprApplies: 0, purposeConsents: '' });
    setAnalyticsAdsPortForTest(allowedPort);
    expect(await syncMetaAnalyticsConsent()).toEqual({
      allowed: true,
      reason: 'gdpr_not_applicable',
    });
    expect(allowedPort.enable).toHaveBeenCalledTimes(1);
    expect(allowedPort.disable).not.toHaveBeenCalled();

    const deniedPort = makeMetaPort({ gdprApplies: 1, purposeConsents: '1000000' });
    setAnalyticsAdsPortForTest(deniedPort);
    expect(await syncMetaAnalyticsConsent()).toEqual({
      allowed: false,
      reason: 'tcf_purposes_missing',
    });
    expect(deniedPort.disable).toHaveBeenCalledTimes(1);
    expect(deniedPort.enable).not.toHaveBeenCalled();
  });
});
