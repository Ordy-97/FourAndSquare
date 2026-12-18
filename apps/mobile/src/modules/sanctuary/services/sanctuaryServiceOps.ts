import { isFeatureEnabled } from '../../../shared/config/index.js';
import type { StoragePort, VersionedStorage } from '../../../shared/storage/index.js';
import { SANCTUARY_CATCHUP_KEY } from '../config/sanctuaryConfig.js';
import type { SanctuaryData } from '../model/schema.js';
import {
  hasPendingChapterReserve,
  mergeMissingChapterReserves,
  resolveCatchupChapterOrder,
} from './sanctuaryCatchupHelpers.js';
import {
  applyReserveCatchup,
  consumeNextPendingBuild,
  creditStones,
  type CreditChapterContext,
  type CreditStonesInput,
  type CreditStonesResult,
  type SanctuaryChapterMeta,
  type TierBuiltEvent,
} from './sanctuaryCredits.js';
import {
  enqueueSanctuaryDiscovery,
  markCatchupDiscoveriesSeen,
} from './sanctuaryDiscoveryBridge.js';
import { grantRewardsForTiers, trackCreditAnalytics } from './sanctuaryServiceTelemetry.js';

function appendLegacyReserveCatchup(
  current: SanctuaryData,
  ctx: CreditChapterContext,
  builtTiers: TierBuiltEvent[],
) {
  if (current.reserve <= 0) return null;
  const legacy = applyReserveCatchup(current, ctx);
  if (legacy.stonesCredited <= 0) return null;
  builtTiers.push(...legacy.builtTiers);
  return legacy;
}

function runChapterByChapterCatchup(
  initialState: SanctuaryData,
  ctx: CreditChapterContext,
): CreditStonesResult {
  let current = initialState;
  let stonesCredited = 0;
  let primaryChapterId: string | null = null;
  const builtTiers: TierBuiltEvent[] = [];

  for (const ch of resolveCatchupChapterOrder(ctx)) {
    const animate = ch.id === ctx.activeChapterId;
    const res = applyReserveCatchup(current, ctx, { chapterId: ch.id, animate });
    if (res.stonesCredited <= 0) continue;
    current = res.nextState;
    stonesCredited += res.stonesCredited;
    builtTiers.push(...res.builtTiers);
    if (animate || !primaryChapterId) primaryChapterId = res.primaryChapterId;
  }

  const legacy = appendLegacyReserveCatchup(current, ctx, builtTiers);
  if (legacy) {
    current = legacy.nextState;
    stonesCredited += legacy.stonesCredited;
    primaryChapterId ??= legacy.primaryChapterId;
  }

  return {
    nextState: current,
    stonesCredited,
    wentToReserve: 0,
    alreadyCredited: false,
    builtTiers,
    primaryChapterId,
  };
}

export async function performAwardStones(params: {
  readonly storage: VersionedStorage<SanctuaryData>;
  readonly input: CreditStonesInput;
  readonly ctx: CreditChapterContext;
  readonly shouldTrack: boolean;
}): Promise<CreditStonesResult> {
  const { storage, input, ctx, shouldTrack } = params;
  const state = await storage.load();
  if (!isFeatureEnabled('sanctuaries') || input.amount <= 0) {
    return creditStones(state, { ...input, amount: 0 }, { chapters: [], activeChapterId: null });
  }
  const result = creditStones(state, input, ctx);
  if (result.alreadyCredited || result.stonesCredited === 0) return result;
  await grantRewardsForTiers(result.builtTiers);
  await storage.save(result.nextState);
  trackCreditAnalytics(input, result, shouldTrack);
  await enqueueSanctuaryDiscovery(result, ctx);
  return result;
}

export async function performSyncReserve(params: {
  readonly storage: VersionedStorage<SanctuaryData>;
  readonly ctx: CreditChapterContext;
  readonly shouldTrack: boolean;
}): Promise<CreditStonesResult> {
  const { storage, ctx, shouldTrack } = params;
  const state = await storage.load();
  if (!isFeatureEnabled('sanctuaries') || !hasPendingChapterReserve(state, ctx)) {
    return applyReserveCatchup(state, { chapters: [], activeChapterId: null });
  }
  const result = runChapterByChapterCatchup(state, ctx);
  if (result.stonesCredited === 0) return result;
  await grantRewardsForTiers(result.builtTiers);
  await storage.save(result.nextState);
  trackCreditAnalytics(null, result, shouldTrack);
  await markCatchupDiscoveriesSeen();
  return result;
}

export async function performCatchupMigration(params: {
  readonly storage: VersionedStorage<SanctuaryData>;
  readonly port: StoragePort;
  readonly computedTotals: Readonly<Record<string, number>>;
  readonly chapters: readonly SanctuaryChapterMeta[];
}): Promise<boolean> {
  const { storage, port, computedTotals, chapters } = params;
  if (!isFeatureEnabled('sanctuaries')) return false;
  const existing = await port.getItem(SANCTUARY_CATCHUP_KEY);
  if (existing !== null) return false;
  const state = await storage.load();
  const { nextState, creditedTotal } = mergeMissingChapterReserves(state, computedTotals, chapters);
  if (creditedTotal > 0) await storage.save(nextState);
  await port.setItem(SANCTUARY_CATCHUP_KEY, '1');
  return true;
}

export async function performCompleteNextPendingBuild(
  storage: VersionedStorage<SanctuaryData>,
  opts?: { readonly skipped?: boolean },
): Promise<SanctuaryData> {
  const state = await storage.load();
  const next = consumeNextPendingBuild(state, opts);
  if (next !== state) await storage.save(next);
  return next;
}
