import type { DetectedMotif, MotifId } from '@fourandsquare/game-core';
import { MOTIF_TIER_THRESHOLDS } from '../config/motifsConfig.js';
import {
  hasClaimedAttempt,
  MAX_CREDITED_ATTEMPT_IDS,
  recordClaimedAttempt,
} from '../../../shared/storage/index.js';
import type { MotifsData, MotifTier } from '../model/schema.js';

export interface MotifTierUp {
  readonly motifId: MotifId;
  readonly fromTier: MotifTier;
  readonly toTier: MotifTier;
}

export interface RecordGameMotifsOutcome {
  readonly alreadyCredited: boolean;
  readonly nextState: MotifsData;
  readonly tierUps: readonly MotifTierUp[];
  readonly newlyDiscovered: readonly MotifId[];
}

export function computeMotifTier(count: number): MotifTier {
  if (count >= MOTIF_TIER_THRESHOLDS.gold) return 3;
  if (count >= MOTIF_TIER_THRESHOLDS.silver) return 2;
  if (count >= MOTIF_TIER_THRESHOLDS.bronze) return 1;
  return 0;
}

export function getMotifTierProgress(
  count: number,
  tier: MotifTier,
): {
  readonly current: number;
  readonly target: number;
} {
  if (tier === 0) return { current: 0, target: MOTIF_TIER_THRESHOLDS.bronze };
  if (tier === 1) return { current: count, target: MOTIF_TIER_THRESHOLDS.silver };
  return { current: count, target: MOTIF_TIER_THRESHOLDS.gold };
}

export function hasAnyDiscoveredMotif(state: MotifsData): boolean {
  return Object.values(state.counts).some((c) => c > 0);
}

interface MotifMutationAcc {
  readonly counts: Record<MotifId, number>;
  readonly tier: Record<MotifId, MotifTier>;
  readonly firstSeenAt: Record<string, number>;
  readonly tierUps: MotifTierUp[];
  readonly newlyDiscovered: MotifId[];
}

function applyMotifIncrement(acc: MotifMutationAcc, id: MotifId, nowMs: number): void {
  const nextCount = acc.counts[id] + 1;
  const prevTier = acc.tier[id];
  const nextTier = computeMotifTier(nextCount);
  acc.counts[id] = nextCount;
  acc.tier[id] = nextTier;
  if (acc.firstSeenAt[id] === undefined) {
    acc.firstSeenAt[id] = Math.max(0, Math.floor(nowMs));
    acc.newlyDiscovered.push(id);
  }
  if (nextTier > prevTier) {
    acc.tierUps.push({ motifId: id, fromTier: prevTier, toTier: nextTier });
  }
}

export function recordGameMotifsInState(
  state: MotifsData,
  detected: readonly DetectedMotif[],
  attemptId: string,
  nowMs: number,
): RecordGameMotifsOutcome {
  if (hasClaimedAttempt(state.creditedAttemptIds, attemptId)) {
    return { alreadyCredited: true, nextState: state, tierUps: [], newlyDiscovered: [] };
  }
  const acc: MotifMutationAcc = {
    counts: { ...state.counts },
    tier: { ...state.tier },
    firstSeenAt: { ...state.firstSeenAt },
    tierUps: [],
    newlyDiscovered: [],
  };
  const seen = new Set<MotifId>();
  for (const entry of detected) {
    if (entry.count > 0 && !seen.has(entry.motifId)) {
      seen.add(entry.motifId);
      applyMotifIncrement(acc, entry.motifId, nowMs);
    }
  }
  const creditedAttemptIds = recordClaimedAttempt(
    state.creditedAttemptIds,
    attemptId,
    MAX_CREDITED_ATTEMPT_IDS,
  );
  return {
    alreadyCredited: false,
    nextState: {
      counts: acc.counts,
      tier: acc.tier,
      firstSeenAt: acc.firstSeenAt,
      creditedAttemptIds,
    },
    tierUps: acc.tierUps,
    newlyDiscovered: acc.newlyDiscovered,
  };
}
