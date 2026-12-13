import { analyticsService } from '../../../services/analyticsService.js';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import type { VersionedStorage } from '../../../shared/storage/index.js';
import { getCosmeticsService } from '../../cosmetics/index.js';
import type { SanctuaryData } from '../model/schema.js';
import { getSanctuaryStorage } from '../storage/sanctuaryStorage.js';
import {
  applyReserveCatchup,
  consumeNextPendingBuild,
  creditStones,
  type CreditChapterContext,
  type CreditStonesInput,
  type CreditStonesResult,
  type TierBuiltEvent,
} from './sanctuaryCredits.js';

export type ChapterContextResolver = () => CreditChapterContext;

let chapterContextResolver: ChapterContextResolver | null = null;

export function setSanctuaryChapterResolver(resolver: ChapterContextResolver | null): void {
  chapterContextResolver = resolver;
}

export function getSanctuaryChapterContext(): CreditChapterContext {
  return chapterContextResolver
    ? chapterContextResolver()
    : { chapters: [], activeChapterId: null };
}

async function grantRewardsForTiers(builtTiers: readonly TierBuiltEvent[]): Promise<void> {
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

function trackCreditAnalytics(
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
      properties: {
        chapter_id: built.chapterId,
        tier: built.tierNumber,
        trigger: built.trigger,
      },
    });
  }
}

export interface SanctuaryServiceOptions {
  readonly storage?: VersionedStorage<SanctuaryData>;
  readonly resolveContext?: ChapterContextResolver;
  readonly trackAnalytics?: boolean;
}

async function performAwardStones(params: {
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
  // Write cosmetics BEFORE persisting/animating sanctuary build state
  await grantRewardsForTiers(result.builtTiers);
  await storage.save(result.nextState);
  trackCreditAnalytics(input, result, shouldTrack);
  return result;
}

async function performSyncReserve(params: {
  readonly storage: VersionedStorage<SanctuaryData>;
  readonly ctx: CreditChapterContext;
  readonly shouldTrack: boolean;
}): Promise<CreditStonesResult> {
  const { storage, ctx, shouldTrack } = params;
  const state = await storage.load();
  if (!isFeatureEnabled('sanctuaries') || state.reserve <= 0) {
    return applyReserveCatchup(state, { chapters: [], activeChapterId: null });
  }
  const result = applyReserveCatchup(state, ctx);
  if (result.stonesCredited === 0) return result;
  await grantRewardsForTiers(result.builtTiers);
  await storage.save(result.nextState);
  trackCreditAnalytics(null, result, shouldTrack);
  return result;
}

async function performCompleteBuild(
  storage: VersionedStorage<SanctuaryData>,
  opts?: { readonly skipped?: boolean },
): Promise<SanctuaryData> {
  const state = await storage.load();
  const next = consumeNextPendingBuild(state, opts);
  if (next !== state) await storage.save(next);
  return next;
}

function makeQueue() {
  let writeQueue: Promise<unknown> = Promise.resolve();
  return <T>(fn: () => Promise<T>): Promise<T> => {
    const next = writeQueue.then(fn, fn);
    writeQueue = next.catch(() => undefined);
    return next;
  };
}

export function createSanctuaryService(options: SanctuaryServiceOptions = {}) {
  const getStorage = (): VersionedStorage<SanctuaryData> =>
    options.storage ?? getSanctuaryStorage();
  const resolveCtx = (): CreditChapterContext =>
    options.resolveContext ? options.resolveContext() : getSanctuaryChapterContext();
  const shouldTrack = options.trackAnalytics ?? true;
  const enqueue = makeQueue();

  return {
    load: () => getStorage().load(),
    awardStones: (input: CreditStonesInput, explicitCtx?: CreditChapterContext) =>
      enqueue(() =>
        performAwardStones({
          storage: getStorage(),
          input,
          ctx: explicitCtx ?? resolveCtx(),
          shouldTrack,
        }),
      ),
    syncReserve: (explicitCtx?: CreditChapterContext) =>
      enqueue(() =>
        performSyncReserve({
          storage: getStorage(),
          ctx: explicitCtx ?? resolveCtx(),
          shouldTrack,
        }),
      ),
    completeNextPendingBuild: (opts?: { readonly skipped?: boolean }) =>
      enqueue(() => performCompleteBuild(getStorage(), opts)),
    reset: () => enqueue(() => getStorage().reset()),
  };
}

let defaultService: ReturnType<typeof createSanctuaryService> | null = null;

export function getSanctuaryService() {
  if (!defaultService) defaultService = createSanctuaryService();
  return defaultService;
}

export function resetSanctuaryServiceForTest(): void {
  defaultService = null;
}
