import type { StoragePort, VersionedStorage } from '../../../shared/storage/index.js';
import type { SanctuaryData } from '../model/schema.js';
import { getSanctuaryStorage, getSanctuaryStoragePort } from '../storage/sanctuaryStorage.js';
import type {
  CreditChapterContext,
  CreditStonesInput,
  SanctuaryChapterMeta,
} from './sanctuaryCredits.js';
import { makeSanctuaryWriteQueue } from './sanctuaryDiscoveryBridge.js';
import {
  performAwardStones,
  performCatchupMigration,
  performCompleteNextPendingBuild,
  performSyncReserve,
} from './sanctuaryServiceOps.js';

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

export interface SanctuaryServiceOptions {
  readonly storage?: VersionedStorage<SanctuaryData>;
  readonly port?: StoragePort;
  readonly resolveContext?: ChapterContextResolver;
  readonly trackAnalytics?: boolean;
}

export function createSanctuaryService(options: SanctuaryServiceOptions = {}) {
  const getStorage = () => options.storage ?? getSanctuaryStorage();
  const getPort = () => options.port ?? getSanctuaryStoragePort();
  const resolveCtx = () => options.resolveContext?.() ?? getSanctuaryChapterContext();
  const shouldTrack = options.trackAnalytics ?? true;
  const enqueue = makeSanctuaryWriteQueue();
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
    applyCatchupMigration: (input: {
      readonly computedTotals: Readonly<Record<string, number>>;
      readonly chapters: readonly SanctuaryChapterMeta[];
    }) =>
      enqueue(() => performCatchupMigration({ storage: getStorage(), port: getPort(), ...input })),
    completeNextPendingBuild: (opts?: { readonly skipped?: boolean }) =>
      enqueue(() => performCompleteNextPendingBuild(getStorage(), opts)),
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
