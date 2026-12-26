import { analyticsService, isOptedOut } from '../../../services/analyticsService.js';
import { META_MILESTONE_LEVELS } from '../config/adsConfig.js';
import type { MetaConsentDecision, PaidAdEvent } from '../model/index.js';
import { getMetaEventsStorage } from '../storage/metaEventsStorage.js';
import { resolveAnalyticsAdsPort } from './metaAnalyticsAdapter.js';
import { evaluateMetaConsent } from './metaConsent.js';
import { resolveAdsPort } from './resolveAdsPort.js';

export async function syncMetaAnalyticsConsent(): Promise<MetaConsentDecision> {
  const port = resolveAnalyticsAdsPort();
  if (!port.isAvailable()) return { allowed: false, reason: 'tcf_unknown' };
  const tcf = await port.getTcfConsent();
  const decision = evaluateMetaConsent(tcf, isOptedOut());
  if (decision.allowed) await port.enable();
  else await port.disable();
  return decision;
}

export async function trackMetaTutorialCompleted(): Promise<boolean> {
  const port = resolveAnalyticsAdsPort();
  if (!port.isAvailable() || isOptedOut()) return false;
  const storage = getMetaEventsStorage();
  const history = await storage.load();
  if (history.tutorialCompletedSent) return false;
  await storage.save({ ...history, tutorialCompletedSent: true });
  await port.logEvent('fb_mobile_tutorial_completion');
  return true;
}

export async function trackMetaLevelAchieved(levelNumber: number): Promise<boolean> {
  if (!(META_MILESTONE_LEVELS as readonly number[]).includes(levelNumber)) return false;
  const port = resolveAnalyticsAdsPort();
  if (!port.isAvailable() || isOptedOut()) return false;
  const storage = getMetaEventsStorage();
  const history = await storage.load();
  if (history.achievedLevelsSent.includes(levelNumber)) return false;
  await storage.save({
    ...history,
    achievedLevelsSent: [...history.achievedLevelsSent, levelNumber],
  });
  await port.logEvent('fb_mobile_level_achieved', { fb_level: levelNumber });
  return true;
}

export function hasKnownAdRevenue(event: PaidAdEvent): boolean {
  return (
    typeof event.valueMicros === 'number' &&
    Number.isFinite(event.valueMicros) &&
    event.valueMicros > 0 &&
    typeof event.currency === 'string' &&
    event.currency.trim().length > 0
  );
}

export async function handlePaidAdEvent(event: PaidAdEvent): Promise<void> {
  if (isOptedOut()) return;
  const metaPort = resolveAnalyticsAdsPort();
  if (hasKnownAdRevenue(event)) {
    analyticsService.track({
      eventName: 'ad_paid',
      properties: {
        format: event.format,
        placement: event.placement,
        valueMicros: event.valueMicros,
        currency: event.currency,
      },
    });
    await metaPort.logAdImpression({
      format: event.format,
      valueMicros: event.valueMicros,
      currency: event.currency,
    });
    return;
  }
  await metaPort.logAdImpression({ format: event.format });
}

let paidBridgeUnsubscribe: (() => void) | null = null;

export function registerAdsPaidEventsBridge(): () => void {
  if (paidBridgeUnsubscribe) return paidBridgeUnsubscribe;
  paidBridgeUnsubscribe = resolveAdsPort().onPaidEvent((event) => {
    void handlePaidAdEvent(event);
  });
  return paidBridgeUnsubscribe;
}

export function resetAdsPaidEventsBridgeForTest(): void {
  paidBridgeUnsubscribe?.();
  paidBridgeUnsubscribe = null;
}
