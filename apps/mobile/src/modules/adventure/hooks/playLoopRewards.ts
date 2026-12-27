import type { GameState } from '@fourandsquare/game-core';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import {
  resolveAdventureChestDrop,
  useRewardsStore,
  type QuestId,
  type VictoryChestSummary,
} from '../../rewards/index.js';
import type { AdventureLevel } from '../model/types.js';
import type { ApplyLevelResultOutput } from '../services/applyLevelResult.js';

export interface AdventureRewardsOutcome {
  readonly chestSummary: VictoryChestSummary | null;
  readonly completedQuestIds: readonly QuestId[];
}

async function grantVictoryChest(
  level: AdventureLevel,
  res: ApplyLevelResultOutput,
): Promise<VictoryChestSummary | null> {
  const drop = resolveAdventureChestDrop({
    pacing: level.pacing,
    starsEarned: res.starsEarned,
    isFirstWin: res.isFirstWin,
  });
  const earnRes = await useRewardsStore
    .getState()
    .earnChest(drop.kind, 'adventure', `adv:${res.attemptId}`);
  if (earnRes.earned) return { kind: earnRes.chest.kind, reason: drop.reason };
  return earnRes.reason === 'full' ? { full: true } : null;
}

export async function recordAdventureRewardsOutcome(
  level: AdventureLevel,
  res: ApplyLevelResultOutput,
  state: GameState,
): Promise<AdventureRewardsOutcome> {
  if (!isFeatureEnabled('rewards') || res.isDuplicate) {
    return { chestSummary: null, completedQuestIds: [] };
  }
  const store = useRewardsStore.getState();
  const completedIds: QuestId[] = [];
  if (state.scores.player1 > 0) {
    completedIds.push(
      ...(await store.recordQuestEvent({
        type: 'squaresFormed',
        eventId: `sq:${res.attemptId}`,
        count: state.scores.player1,
      })),
    );
  }
  if (!res.isVictory) return { chestSummary: null, completedQuestIds: completedIds };
  completedIds.push(
    ...(await store.recordQuestEvent({
      type: 'adventureWin',
      eventId: `adv:${res.attemptId}`,
      stars: res.starsEarned,
    })),
  );
  const chestSummary = await grantVictoryChest(level, res);
  return { chestSummary, completedQuestIds: completedIds };
}
