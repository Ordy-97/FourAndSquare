import { analyticsService } from '../../../services/analyticsService.js';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { getCosmeticsService } from '../../cosmetics/index.js';
import type { CreditStonesInput, CreditStonesResult, TierBuiltEvent } from './sanctuaryCredits.js';

export async function grantRewardsForTiers(builtTiers: readonly TierBuiltEvent[]): Promise<void> {
  if (builtTiers.length === 0) return;
  const cosmetics = getCosmeticsService();
  for (const tierEvent of builtTiers) {
    for (const rewardId of tierEvent.rewardIds) {
      await cosmetics.grantCosmetic(
        rewardId,
        `sanctuary:${tierEvent.chapterId}:tier-${tierEvent.tierNumber}`,
      );
    }
  }
}

export function trackCreditAnalytics(
  input: CreditStonesInput | null,
  result: CreditStonesResult,
  shouldTrack: boolean,
): void {
  if (!shouldTrack || !isFeatureEnabled('sanctuaries')) return;
  if (input && result.stonesCredited > 0) {
    analyticsService.track({
      eventName: 'stones_earned',
      properties: {
        amount: result.stonesCredited,
        source: input.source,
        chapter_id: result.primaryChapterId ?? 'reserve',
      },
    });
  }
  for (const built of result.builtTiers) {
    analyticsService.track({
      eventName: 'sanctuary_tier_built',
      properties: { chapter_id: built.chapterId, tier: built.tierNumber, trigger: built.trigger },
    });
  }
}
