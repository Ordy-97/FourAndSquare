import { isFeatureEnabled } from '../../../shared/config/index.js';
import { useDiscoveryStore } from '../../discovery/index.js';
import { useSanctuaryStore, type LastCreditSummary } from '../../sanctuary/index.js';
import type { SequenceEvent, StoneFillPayload } from '../model/sequenceTypes.js';

export type PostFlightPayload = Pick<
  Extract<SequenceEvent, { type: 'FINISH_FLIGHT' }>,
  'build' | 'stoneFill' | 'reserveStones' | 'skipMotif'
>;

function buildStoneFillPayload(summary: LastCreditSummary): StoneFillPayload {
  return {
    chapterId: summary.targetChapterId ?? '',
    stonesGained: summary.stonesCredited - summary.wentToReserve,
    fromStones: summary.fromStones,
    toStones: summary.toStones,
    builtTiers: summary.builtTiers,
    tierCost: summary.tierCost,
  };
}

function isFirstDiscoveryUnseen(id: 'firstStone' | 'firstMotif'): boolean {
  return isFeatureEnabled('discovery') && useDiscoveryStore.getState().data.seen[id] === undefined;
}

function canPlayStoneFill(summary: LastCreditSummary): boolean {
  return (
    Boolean(summary.targetChapterId) &&
    summary.builtTiers < 4 &&
    summary.wentToReserve < summary.stonesCredited &&
    !isFirstDiscoveryUnseen('firstStone')
  );
}

export function resolveSanctuaryPostFlight(includeMotifFlag: boolean): PostFlightPayload {
  const sanctuaryState = useSanctuaryStore.getState();
  const skipMotif = includeMotifFlag && isFirstDiscoveryUnseen('firstMotif');
  const build = isFeatureEnabled('sanctuaries') ? sanctuaryState.pendingBuilds[0] : undefined;
  if (build) return { build, skipMotif };

  const summary = sanctuaryState.lastCreditSummary;
  if (!summary) return { skipMotif };
  if (canPlayStoneFill(summary)) return { stoneFill: buildStoneFillPayload(summary), skipMotif };
  if (summary.wentToReserve > 0 && summary.wentToReserve >= summary.stonesCredited) {
    return { reserveStones: summary.wentToReserve, skipMotif };
  }
  return { skipMotif };
}
