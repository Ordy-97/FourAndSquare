import type { DetectedMotif } from '@fourandsquare/game-core';
import { analyticsService } from '../../../services/analyticsService.js';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { systemClockPort, type ClockPort } from '../../../shared/lib/ports/index.js';
import type { VersionedStorage } from '../../../shared/storage/index.js';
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

export function createMotifsService(options: MotifsServiceOptions = {}): MotifsService {
  const getStorage = (): VersionedStorage<MotifsData> => options.storage ?? getMotifsStorage();
  const clock = options.clock ?? systemClockPort;
  const shouldTrack = options.trackAnalytics ?? true;

  async function load(): Promise<MotifsData> {
    return getStorage().load();
  }

  async function recordGameMotifs(
    detected: readonly DetectedMotif[],
    attemptId: string,
    meta?: RecordMotifMeta,
  ): Promise<RecordGameMotifsOutcome> {
    const state = await load();
    const outcome = recordGameMotifsInState(state, detected, attemptId, clock.now());
    if (!outcome.alreadyCredited) {
      await getStorage().save(outcome.nextState);
      if (shouldTrack && detected.length > 0 && isFeatureEnabled('motifs')) {
        emitMotifAnalytics(detected, outcome, meta);
      }
      if (isFeatureEnabled('sanctuaries') && outcome.tierUps.length > 0) {
        const sanctuary = useSanctuaryStore.getState();
        for (const tu of outcome.tierUps) {
          for (let tier = tu.fromTier + 1; tier <= tu.toTier; tier += 1) {
            await sanctuary.awardStones({
              amount: 1,
              source: 'carnet',
              attemptId: `carnet:${tu.motifId}:t${tier}`,
            });
          }
        }
      }
    }
    return outcome;
  }

  return {
    load,
    recordGameMotifs,
    reset: () => getStorage().reset(),
  };
}

let defaultService: MotifsService | null = null;

export function getMotifsService(): MotifsService {
  if (!defaultService) {
    defaultService = createMotifsService();
  }
  return defaultService;
}

export function resetMotifsServiceForTest(): void {
  defaultService = null;
}
