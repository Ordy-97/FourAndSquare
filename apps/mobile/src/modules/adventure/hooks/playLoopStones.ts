import type { BonusId, GameState } from '@fourandsquare/game-core';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { recordGameMotifsInState, useMotifsStore } from '../../motifs/index.js';
import { useSanctuaryStore } from '../../sanctuary/index.js';
import type { EconomyData } from '../../economy/index.js';
import type { AdventureLevel } from '../model/types.js';
import type { ApplyLevelResultOutput } from '../services/applyLevelResult.js';
import { refreshSanctuaryChapterContext } from '../services/sanctuaryBridge.js';

export type PlayResultContextRef = {
  readonly history?: readonly GameState[];
  readonly bonusUsed?: readonly BonusId[];
};

function computeCarnetStonesPreview(res: ApplyLevelResultOutput): number {
  if (!isFeatureEnabled('motifs') || !res.detectedMotifs?.length) return 0;
  const motifData = useMotifsStore.getState().data;
  const preview = recordGameMotifsInState(motifData, res.detectedMotifs, res.attemptId, 0);
  if (preview.alreadyCredited) return 0;
  return preview.tierUps.reduce((acc, tu) => acc + (tu.toTier - tu.fromTier), 0);
}

export function computeExpectedStonesGained(
  level: AdventureLevel,
  res: ApplyLevelResultOutput,
  prev: EconomyData,
): number {
  if (!isFeatureEnabled('sanctuaries')) return 0;
  const prevStars = prev.completedLevels[String(level.number)]?.stars ?? 0;
  const newStars = res.isVictory ? Math.max(0, res.bestStars - prevStars) : 0;
  return newStars + computeCarnetStonesPreview(res);
}

export async function recordAdventureStones(
  level: AdventureLevel,
  res: ApplyLevelResultOutput,
  prev: EconomyData,
): Promise<void> {
  if (!isFeatureEnabled('sanctuaries') || !res.isVictory) return;
  const prevStars = prev.completedLevels[String(level.number)]?.stars ?? 0;
  const newStars = Math.max(0, res.bestStars - prevStars);
  if (newStars <= 0) return;
  const ctx = await refreshSanctuaryChapterContext();
  await useSanctuaryStore.getState().awardStones(
    {
      amount: newStars,
      source: 'adventure',
      levelChapterId: level.chapterId,
      attemptId: `adv:${res.attemptId}`,
    },
    ctx,
  );
}
