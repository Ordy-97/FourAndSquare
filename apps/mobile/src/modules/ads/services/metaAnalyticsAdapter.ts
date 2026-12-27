import { registerPlugin } from '@capacitor/core';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { getPlatform } from '../../../shared/platform/index.js';
import type {
  AdImpressionMetaInput,
  AnalyticsAdsPort,
  MetaEventParams,
  TcfConsentSnapshot,
} from '../model/index.js';

interface MetaEventsPluginBridge {
  getTcfConsent(): Promise<{ gdprApplies?: number; purposeConsents?: string }>;
  enable(): Promise<{ enabled?: boolean }>;
  disable(): Promise<void>;
  logEvent(options: { name: string; params?: MetaEventParams }): Promise<void>;
  logAdImpression(options: AdImpressionMetaInput): Promise<void>;
}

const UNKNOWN_TCF: TcfConsentSnapshot = { gdprApplies: null, purposeConsents: '' };

export const noopAnalyticsAdsAdapter: AnalyticsAdsPort = {
  isAvailable: () => false,
  getTcfConsent: async () => UNKNOWN_TCF,
  enable: async () => false,
  disable: async () => undefined,
  logEvent: async () => undefined,
  logAdImpression: async () => undefined,
};

function normalizeGdprApplies(raw: number | undefined): number | null {
  return raw === 0 || raw === 1 ? raw : null;
}

export function createNativeMetaAnalyticsAdapter(): AnalyticsAdsPort {
  const plugin = registerPlugin<MetaEventsPluginBridge>('MetaEvents');
  return {
    isAvailable: () => true,
    async getTcfConsent(): Promise<TcfConsentSnapshot> {
      try {
        const res = await plugin.getTcfConsent();
        return {
          gdprApplies: normalizeGdprApplies(res.gdprApplies),
          purposeConsents: typeof res.purposeConsents === 'string' ? res.purposeConsents : '',
        };
      } catch {
        return UNKNOWN_TCF;
      }
    },
    async enable(): Promise<boolean> {
      try {
        const res = await plugin.enable();
        return Boolean(res.enabled);
      } catch {
        return false;
      }
    },
    async disable(): Promise<void> {
      await plugin.disable().catch(() => undefined);
    },
    async logEvent(name: string, params?: MetaEventParams): Promise<void> {
      await plugin.logEvent(params ? { name, params } : { name }).catch(() => undefined);
    },
    async logAdImpression(input: AdImpressionMetaInput): Promise<void> {
      await plugin.logAdImpression(input).catch(() => undefined);
    },
  };
}

let customPort: AnalyticsAdsPort | null = null;
let cachedNativePort: AnalyticsAdsPort | null = null;

export function resolveAnalyticsAdsPort(): AnalyticsAdsPort {
  if (customPort) return customPort;
  if (getPlatform() === 'android_app' && isFeatureEnabled('ads')) {
    if (!cachedNativePort) cachedNativePort = createNativeMetaAnalyticsAdapter();
    return cachedNativePort;
  }
  return noopAnalyticsAdsAdapter;
}

export function setAnalyticsAdsPortForTest(port: AnalyticsAdsPort): void {
  customPort = port;
}

export function resetAnalyticsAdsPort(): void {
  customPort = null;
  cachedNativePort = null;
}
