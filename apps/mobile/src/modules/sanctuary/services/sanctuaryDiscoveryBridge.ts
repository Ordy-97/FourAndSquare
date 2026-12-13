import { isFeatureEnabled } from '../../../shared/config/index.js';
import { getDiscoveryService } from '../../discovery/index.js';
import type { CreditChapterContext, CreditStonesResult } from './sanctuaryCredits.js';

export async function enqueueSanctuaryDiscovery(
  result: CreditStonesResult,
  ctx: CreditChapterContext,
): Promise<void> {
  if (!isFeatureEnabled('discovery')) return;
  const firstBuilt = result.builtTiers[0];
  const chId = firstBuilt?.chapterId ?? result.primaryChapterId ?? ctx.chapters[0]?.id;
  const chNum = ctx.chapters.find((c) => c.id === chId)?.number ?? 1;
  await getDiscoveryService().enqueueDiscovery(firstBuilt ? 'firstTier' : 'firstStone', {
    chapterId: chId,
    chapterNumber: chNum,
    tierNumber: firstBuilt?.tierNumber,
  });
}

export async function markCatchupDiscoveriesSeen(): Promise<void> {
  if (!isFeatureEnabled('discovery')) return;
  await getDiscoveryService().markSeen(['sanctuaryGhost', 'firstStone', 'firstTier']);
}
