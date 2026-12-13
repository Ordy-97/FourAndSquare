import { isFeatureEnabled, type FeatureFlagName } from '../../../shared/config/index.js';
import {
  DISCOVERY_LOT_FLAG,
  DISCOVERY_MAX_PER_SESSION,
  DISCOVERY_SURFACES,
  type DiscoveryId,
} from '../config/discoveryConfig.js';
import type {
  ActiveDiscovery,
  DiscoveryData,
  DiscoveryMeta,
  DiscoverySessionState,
  DiscoveryTakeContext,
} from '../model/schema.js';

export type FlagChecker = (flag: FeatureFlagName) => boolean;

export const INITIAL_DISCOVERY_SESSION: DiscoverySessionState = {
  shownThisSession: 0,
  lastEndGameId: null,
};

export function isDiscoveryEligible(
  id: DiscoveryId,
  flagFn: FlagChecker = isFeatureEnabled,
): boolean {
  return flagFn('discovery') && flagFn(DISCOVERY_LOT_FLAG[id]);
}

export function enqueueDiscoveryInState(params: {
  readonly data: DiscoveryData;
  readonly id: DiscoveryId;
  readonly meta?: DiscoveryMeta;
  readonly isFlagEnabled?: FlagChecker;
}): DiscoveryData {
  const flagFn = params.isFlagEnabled ?? isFeatureEnabled;
  if (!isDiscoveryEligible(params.id, flagFn)) return params.data;
  if (params.data.seen[params.id] !== undefined) return params.data;
  const alreadyQueued = params.data.queue.includes(params.id);
  const nextMeta = params.meta
    ? { ...params.data.meta, [params.id]: params.meta }
    : params.data.meta;
  if (alreadyQueued) {
    return params.meta && !params.data.meta[params.id]
      ? { ...params.data, meta: nextMeta }
      : params.data;
  }
  return {
    ...params.data,
    queue: [...params.data.queue, params.id],
    meta: nextMeta,
  };
}

function canTakeForContext(
  id: DiscoveryId,
  data: DiscoveryData,
  ctx: DiscoveryTakeContext,
  flagFn: FlagChecker,
): boolean {
  if (data.seen[id] !== undefined) return false;
  if (!isDiscoveryEligible(id, flagFn)) return false;
  if (!DISCOVERY_SURFACES[id].includes(ctx.surface)) return false;
  return !ctx.eligibleIds || ctx.eligibleIds.includes(id);
}

function isEndGameBlocked(session: DiscoverySessionState, ctx: DiscoveryTakeContext): boolean {
  if (ctx.surface !== 'endGame' || !ctx.endGameId) return false;
  return session.lastEndGameId === ctx.endGameId;
}

export interface TakeNextDiscoveryResult {
  readonly next: ActiveDiscovery | null;
  readonly data: DiscoveryData;
  readonly session: DiscoverySessionState;
}

export function takeNextDiscoveryInState(params: {
  readonly data: DiscoveryData;
  readonly session: DiscoverySessionState;
  readonly context: DiscoveryTakeContext;
  readonly nowMs: number;
  readonly isFlagEnabled?: FlagChecker;
}): TakeNextDiscoveryResult {
  const { data, session, context, nowMs } = params;
  const flagFn = params.isFlagEnabled ?? isFeatureEnabled;
  if (!flagFn('discovery') || context.opensNewObjectiveSheet) {
    return { next: null, data, session };
  }
  if (session.shownThisSession >= DISCOVERY_MAX_PER_SESSION || isEndGameBlocked(session, context)) {
    return { next: null, data, session };
  }
  const picked = data.queue.find((id) => canTakeForContext(id, data, context, flagFn));
  if (!picked) return { next: null, data, session };
  const nextData: DiscoveryData = {
    ...data,
    seen: { ...data.seen, [picked]: nowMs },
    queue: data.queue.filter((item) => item !== picked),
  };
  const nextSession: DiscoverySessionState = {
    shownThisSession: session.shownThisSession + 1,
    lastEndGameId:
      context.surface === 'endGame'
        ? (context.endGameId ?? session.lastEndGameId)
        : session.lastEndGameId,
  };
  return {
    next: { id: picked, meta: data.meta[picked] },
    data: nextData,
    session: nextSession,
  };
}

export function markDiscoveriesSeenInState(
  data: DiscoveryData,
  ids: readonly DiscoveryId[],
  nowMs: number,
): DiscoveryData {
  if (ids.length === 0) return data;
  const nextSeen: Record<string, number> = { ...data.seen };
  let changed = false;
  for (const id of ids) {
    if (nextSeen[id] === undefined) {
      nextSeen[id] = nowMs;
      changed = true;
    }
  }
  const idSet = new Set<DiscoveryId>(ids);
  const nextQueue = data.queue.filter((item) => !idSet.has(item));
  if (!changed && nextQueue.length === data.queue.length) return data;
  return { ...data, seen: nextSeen, queue: nextQueue };
}
