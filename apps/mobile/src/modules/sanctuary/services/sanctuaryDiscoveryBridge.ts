import { isFeatureEnabled } from '../../../shared/config/index.js';
import { getDiscoveryService } from '../../discovery/index.js';
import type { CreditChapterContext, CreditStonesResult } from './sanctuaryCredits.js';

export function makeSanctuaryWriteQueue() {
  let writeQueue: Promise<unknown> = Promise.resolve();
  return <T>(fn: () => Promise<T>): Promise<T> => {
    const next = writeQueue.then(fn, fn);
    writeQueue = next.catch(() => undefined);
    return next;
  };
}

function resolveTargetMeta(result: CreditStonesResult, ctx: CreditChapterContext) {
  const firstBuilt = result.builtTiers[0];
  const chId = firstBuilt?.chapterId ?? result.primaryChapterId ?? ctx.chapters[0]?.id;
  const chNum = ctx.chapters.find((c) => c.id === chId)?.number ?? 1;
  return { firstBuilt, chId, chNum };
}

export async function enqueueSanctuaryDiscovery(
  result: CreditStonesResult,
  ctx: CreditChapterContext,
): Promise<void> {
  if (!isFeatureEnabled('discovery')) return;
  const { firstBuilt, chId, chNum } = resolveTargetMeta(result, ctx);
  if (firstBuilt) {
    await getDiscoveryService().markSeen(['firstStone']);
  }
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
