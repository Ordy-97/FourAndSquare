import type { DetectedMotif } from '@fourandsquare/game-core';
import { analyticsService } from '../../../services/analyticsService.js';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { systemClockPort, type ClockPort } from '../../../shared/lib/ports/index.js';
import type { VersionedStorage } from '../../../shared/storage/index.js';
import { getDiscoveryService } from '../../discovery/index.js';
import { useLeagueStore } from '../../league/index.js';
import { useSanctuaryStore } from '../../sanctuary/index.js';
import type { MotifsData } from '../model/schema.js';
import { getMotifsStorage } from '../storage/motifsStorage.js';
import { recordGameMotifsInState, type RecordGameMotifsOutcome } from './motifsState.js';

export type MotifPlayMode = 'adventure' | 'daily' | 'salon' | 'arena' | 'expedition';

export interface RecordMotifMeta {
  readonly levelId?: string | number;
  readonly mode?: MotifPlayMode;
}

export interface MotifsServiceOptions {
  readonly storage?: VersionedStorage<MotifsData>;
  readonly clock?: ClockPort;
  readonly trackAnalytics?: boolean;
}

export interface MotifsService {
  load(): Promise<MotifsData>;
  recordGameMotifs(
    detected: readonly DetectedMotif[],
    attemptId: string,
    meta?: RecordMotifMeta,
  ): Promise<RecordGameMotifsOutcome>;
  reset(): Promise<void>;
}

function emitMotifAnalytics(
  detected: readonly DetectedMotif[],
  outcome: RecordGameMotifsOutcome,
  meta?: RecordMotifMeta,
): void {
  const seen = new Set<string>();
  for (const entry of detected) {
    if (entry.count <= 0 || seen.has(entry.motifId)) continue;
    seen.add(entry.motifId);
    analyticsService.track({
      eventName: 'motif_completed',
      properties: {
        motif_id: entry.motifId,
        tier: outcome.nextState.tier[entry.motifId],
        level_id: meta?.levelId ?? null,
        mode: meta?.mode ?? 'adventure',
      },
    });
  }
}

async function maybeEnqueueFirstMotif(
  stateBefore: MotifsData,
  detected: readonly DetectedMotif[],
): Promise<void> {
  if (!isFeatureEnabled('discovery')) return;
  const hadAnyMotif = Object.values(stateBefore.counts).some((count) => count > 0);
  const firstEntry = hadAnyMotif ? undefined : detected.find((entry) => entry.count > 0);
  if (firstEntry) {
    await getDiscoveryService().enqueueDiscovery('firstMotif', { motifId: firstEntry.motifId });
  }
}

async function awardCarnetTierStones(outcome: RecordGameMotifsOutcome): Promise<void> {
  if (outcome.tierUps.length === 0) return;
  const sanctuaryOn = isFeatureEnabled('sanctuaries');
  const sanctuary = sanctuaryOn ? useSanctuaryStore.getState() : null;
  for (const tu of outcome.tierUps) {
    for (let tier = tu.fromTier + 1; tier <= tu.toTier; tier += 1) {
      if (sanctuary) {
        await sanctuary.awardStones({
          amount: 1,
          source: 'carnet',
          attemptId: `carnet:${tu.motifId}:t${tier}`,
        });
      }
      void useLeagueStore.getState().recordAction('carnet_tier', `carnet:${tu.motifId}:t${tier}`);
    }
  }
}

async function handleMotifPostEffects(params: {
  readonly stateBefore: MotifsData;
  readonly outcome: RecordGameMotifsOutcome;
  readonly detected: readonly DetectedMotif[];
  readonly shouldTrack: boolean;
  readonly meta?: RecordMotifMeta;
}): Promise<void> {
  const { stateBefore, outcome, detected, shouldTrack, meta } = params;
  if (shouldTrack && detected.length > 0 && isFeatureEnabled('motifs')) {
    emitMotifAnalytics(detected, outcome, meta);
  }
  await maybeEnqueueFirstMotif(stateBefore, detected);
  await awardCarnetTierStones(outcome);
}

export function createMotifsService(options: MotifsServiceOptions = {}): MotifsService {
  const getStorage = (): VersionedStorage<MotifsData> => options.storage ?? getMotifsStorage();
  const clock = options.clock ?? systemClockPort;
  const shouldTrack = options.trackAnalytics ?? true;

  return {
    load: () => getStorage().load(),
    recordGameMotifs: async (detected, attemptId, meta) => {
      const state = await getStorage().load();
      const outcome = recordGameMotifsInState(state, detected, attemptId, clock.now());
      if (!outcome.alreadyCredited) {
        await getStorage().save(outcome.nextState);
        await handleMotifPostEffects({ stateBefore: state, outcome, detected, shouldTrack, meta });
      }
      return outcome;
    },
    reset: () => getStorage().reset(),
  };
}

let defaultService: MotifsService | null = null;

export function getMotifsService(): MotifsService {
  if (!defaultService) defaultService = createMotifsService();
  return defaultService;
}

export function resetMotifsServiceForTest(): void {
  defaultService = null;
}
