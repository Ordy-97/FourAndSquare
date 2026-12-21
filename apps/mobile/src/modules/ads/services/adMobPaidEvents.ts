import type { AdMobPlugin, AdMobRevenueData } from '@capacitor-community/admob';
import type { AdFormat, PaidAdEvent } from '../model/index.js';

export interface AdMobPaidEventsModule {
  readonly rewardedImpressionEvent: string;
  readonly interstitialImpressionEvent: string;
}

function mapRevenueEvent(format: AdFormat, placement: string, data: AdMobRevenueData): PaidAdEvent {
  return {
    format,
    placement,
    valueMicros: data.valueMicros,
    currency: data.currencyCode,
  };
}

export function createPaidEventsTracker(getRewardedPlacement: () => string) {
  const listeners = new Set<(e: PaidAdEvent) => void>();
  let attached = false;

  const emit = (format: AdFormat, placement: string, data: AdMobRevenueData): void => {
    const event = mapRevenueEvent(format, placement, data);
    for (const cb of listeners) {
      cb(event);
    }
  };

  async function ensureAttached(admob: AdMobPlugin, events: AdMobPaidEventsModule): Promise<void> {
    if (attached) return;
    attached = true;
    const addListener = admob.addListener as (
      eventName: string,
      listenerFunc: (data: AdMobRevenueData) => void,
    ) => Promise<unknown>;
    await addListener(events.rewardedImpressionEvent, (data) => {
      emit('rewarded', getRewardedPlacement(), data);
    }).catch(() => undefined);
    await addListener(events.interstitialImpressionEvent, (data) => {
      emit('interstitial', 'adventure_interstitial', data);
    }).catch(() => undefined);
  }

  function subscribe(cb: (e: PaidAdEvent) => void): () => void {
    listeners.add(cb);
    return () => {
      listeners.delete(cb);
    };
  }

  return { ensureAttached, subscribe };
}
