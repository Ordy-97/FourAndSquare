import { analyticsService } from '../../../services/analyticsService.js';
import { systemClockPort, type ClockPort } from '../../../shared/lib/ports/index.js';
import { recordSessionPrompt } from '../../../shared/lib/sessionPromptArbiter.js';
import type { VersionedStorage } from '../../../shared/storage/index.js';
import type { DiscoveryId } from '../config/discoveryConfig.js';
import type {
  ActiveDiscovery,
  DiscoveryData,
  DiscoveryMeta,
  DiscoverySessionState,
  DiscoveryTakeContext,
} from '../model/schema.js';
import { getDiscoveryStorage } from '../storage/discoveryStorage.js';
import {
  INITIAL_DISCOVERY_SESSION,
  enqueueDiscoveryInState,
  markDiscoveriesSeenInState,
  takeNextDiscoveryInState,
  type FlagChecker,
} from './discoveryArbiter.js';

export interface DiscoveryServiceOptions {
  readonly storage?: VersionedStorage<DiscoveryData>;
  readonly clock?: ClockPort;
  readonly isFlagEnabled?: FlagChecker;
  readonly trackAnalytics?: boolean;
}

function makeQueue() {
  let writeQueue: Promise<unknown> = Promise.resolve();
  return <T>(fn: () => Promise<T>): Promise<T> => {
    const next = writeQueue.then(fn, fn);
    writeQueue = next.catch(() => undefined);
    return next;
  };
}

function recordShownSideEffects(id: DiscoveryId, shouldTrack: boolean): void {
  recordSessionPrompt('discovery');
  if (!shouldTrack) return;
  analyticsService.track({
    eventName: 'discovery_shown',
    properties: { discovery_id: id },
  });
}

async function performTakeNext(params: {
  readonly storage: VersionedStorage<DiscoveryData>;
  readonly session: DiscoverySessionState;
  readonly context: DiscoveryTakeContext;
  readonly nowMs: number;
  readonly isFlagEnabled?: FlagChecker;
  readonly shouldTrack: boolean;
}): Promise<{
  readonly next: ActiveDiscovery | null;
  readonly data: DiscoveryData;
  readonly session: DiscoverySessionState;
}> {
  const data = await params.storage.load();
  const res = takeNextDiscoveryInState({
    data,
    session: params.session,
    context: params.context,
    nowMs: params.nowMs,
    isFlagEnabled: params.isFlagEnabled,
  });
  if (res.next) {
    await params.storage.save(res.data);
    recordShownSideEffects(res.next.id, params.shouldTrack);
  }
  return res;
}

async function performEnqueue(
  storage: VersionedStorage<DiscoveryData>,
  id: DiscoveryId,
  meta: DiscoveryMeta | undefined,
  isFlagEnabled?: FlagChecker,
): Promise<DiscoveryData> {
  const data = await storage.load();
  const next = enqueueDiscoveryInState({ data, id, meta, isFlagEnabled });
  if (next !== data) await storage.save(next);
  return next;
}

async function performMarkSeen(
  storage: VersionedStorage<DiscoveryData>,
  ids: readonly DiscoveryId[],
  nowMs: number,
): Promise<DiscoveryData> {
  const data = await storage.load();
  const next = markDiscoveriesSeenInState(data, ids, nowMs);
  if (next !== data) await storage.save(next);
  return next;
}

export function createDiscoveryService(options: DiscoveryServiceOptions = {}) {
  const getStorage = () => options.storage ?? getDiscoveryStorage();
  const clock = options.clock ?? systemClockPort;
  const shouldTrack = options.trackAnalytics ?? true;
  const enqueue = makeQueue();
  let session: DiscoverySessionState = INITIAL_DISCOVERY_SESSION;

  return {
    getSessionState: () => session,
    load: () => getStorage().load(),
    enqueueDiscovery: (id: DiscoveryId, meta?: DiscoveryMeta) =>
      enqueue(() => performEnqueue(getStorage(), id, meta, options.isFlagEnabled)),
    takeNextDiscovery: (context: DiscoveryTakeContext) =>
      enqueue(async () => {
        const res = await performTakeNext({
          storage: getStorage(),
          session,
          context,
          nowMs: clock.now(),
          isFlagEnabled: options.isFlagEnabled,
          shouldTrack,
        });
        session = res.session;
        return { next: res.next, data: res.data };
      }),
    markSeen: (ids: readonly DiscoveryId[]) =>
      enqueue(() => performMarkSeen(getStorage(), ids, clock.now())),
    reset: () =>
      enqueue(async () => {
        session = INITIAL_DISCOVERY_SESSION;
        await getStorage().reset();
      }),
  };
}

let defaultService: ReturnType<typeof createDiscoveryService> | null = null;

export function getDiscoveryService() {
  if (!defaultService) defaultService = createDiscoveryService();
  return defaultService;
}

export function resetDiscoveryServiceForTest(): void {
  defaultService = null;
}
