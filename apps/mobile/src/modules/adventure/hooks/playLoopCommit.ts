import type { BonusId, GameState } from '@fourandsquare/game-core';
import { analyticsService } from '../../../services/analyticsService.js';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { getShopIntroStage, setShopIntroStage } from '../../../shared/tutorial/index.js';
import { useDiscoveryStore } from '../../discovery/index.js';
import { useLeagueStore } from '../../league/index.js';
import { useMotifsStore } from '../../motifs/index.js';
import { recordAdventureLevelForAds } from '../components/playResultInterstitial.js';
import {
  ONLINE_UNLOCK_LEVEL,
  ONLINE_UNLOCK_XP,
  calculateTotalStars,
  toEconomyData,
  useEconomyStore,
  type EconomyData,
} from '../../economy/index.js';
import type { AdventureLevel } from '../model/types.js';
import { applyLevelResult, type ApplyLevelResultOutput } from '../services/applyLevelResult.js';
import { refreshSanctuaryChapterContext } from '../services/sanctuaryBridge.js';
import { recordLevelResult } from '../storage/index.js';
import { useResultSequenceStore } from '../store/resultSequenceStore.js';
import { recordAdventureStones } from './playLoopStones.js';

export { computeExpectedStonesGained } from './playLoopStones.js';

const MAX_ADVENTURE_LEVEL = 72;

export interface PlayResultContext {
  readonly history?: readonly GameState[];
  readonly bonusUsed?: readonly BonusId[];
  readonly openedNewObjective?: boolean;
}

function maybeInitShopIntro(isVictory: boolean, levelNumber: number, prevUnlocked: boolean): void {
  if (!isVictory || levelNumber < 17 || prevUnlocked) return;
  if (getShopIntroStage() === 'none') void setShopIntroStage('claim_free');
}

function recordAdventureMotifsAndSlots(level: AdventureLevel, res: ApplyLevelResultOutput): void {
  if (!isFeatureEnabled('motifs')) return;
  if (res.detectedMotifs && res.detectedMotifs.length > 0) {
    void refreshSanctuaryChapterContext().then(() =>
      useMotifsStore.getState().recordMatchMotifs(res.detectedMotifs ?? [], res.attemptId, {
        levelId: level.id,
        mode: 'adventure',
      }),
    );
  }
  if (!res.isVictory || !res.newlyEarnedSlots) return;
  const slots = ['win', 'motif', 'challenge'] as const;
  for (const slot of slots) {
    if (res.newlyEarnedSlots[slot]) {
      analyticsService.track({
        eventName: 'star_slot_earned',
        properties: { level_id: level.id, slot },
      });
    }
  }
}

export function commitPlayResult(
  level: AdventureLevel,
  res: ApplyLevelResultOutput,
  prev: EconomyData,
  state: GameState,
): boolean {
  const seen = prev.arenaUnlockSeen ?? false;
  void useEconomyStore.getState().applyEconomyData(res.nextEconomy);
  void recordLevelResult(level.id, {
    isVictory: res.isVictory,
    movesCount: state.movesCount,
    durationMs: state.elapsedMs ?? 0,
    starsEarned: res.starsEarned,
  });
  void recordAdventureStones(level, res, prev).then(() => {
    recordAdventureMotifsAndSlots(level, res);
  });
  if (res.isVictory && !res.isDuplicate) {
    void useLeagueStore.getState().recordAction('adventure_win', `adv:${res.attemptId}`);
  }
  if (!res.isDuplicate) {
    recordAdventureLevelForAds(prev, res.nextEconomy);
  }
  maybeInitShopIntro(res.isVictory, level.number, prev.shopUnlocked);
  const byLevel = level.number === ONLINE_UNLOCK_LEVEL && res.isVictory;
  const byXp = prev.xp < ONLINE_UNLOCK_XP && res.nextEconomy.xp >= ONLINE_UNLOCK_XP;
  return (byLevel || byXp) && !seen;
}

export function buildPlayResult(
  attemptId: string,
  level: AdventureLevel,
  state: GameState,
  opts: { readonly processedAttempts: Set<string>; readonly context?: PlayResultContext },
) {
  const prev = toEconomyData(useEconomyStore.getState());
  const res = applyLevelResult({
    attemptId,
    levelNumber: level.number,
    levelConfig: level.config,
    consumesLife: level.consumesLife,
    movesCount: state.movesCount,
    playerSquares: state.scores.player1,
    playerSeconds: Math.floor((state.elapsedMs ?? 0) / 1000),
    margin: state.scores.player1 - state.scores.player2,
    isVictory: state.endResult?.isVictory ?? false,
    endResult: state.endResult,
    previousEconomy: prev,
    processedAttempts: opts.processedAttempts,
    history: opts.context?.history,
    bonusUsed: opts.context?.bonusUsed,
    finalState: state,
  });
  return { prev, res };
}

function resolveMotifSequenceOpts(res: ApplyLevelResultOutput) {
  const earnedMotifId = res.isVictory
    ? res.detectedMotifs?.find((entry) => entry.count > 0)?.motifId
    : undefined;
  const skipSequenceMotifFlight = Boolean(
    earnedMotifId &&
    isFeatureEnabled('discovery') &&
    useDiscoveryStore.getState().data.seen.firstMotif === undefined,
  );
  return { earnedMotifId, skipSequenceMotifFlight };
}

export function startResultSequence(
  res: ApplyLevelResultOutput,
  prev: EconomyData,
  lvl: AdventureLevel,
  opts?: { readonly next?: AdventureLevel | null; readonly openedNewObjective?: boolean },
): void {
  const toLevelNumber =
    lvl.number >= MAX_ADVENTURE_LEVEL ? null : (opts?.next?.number ?? lvl.number + 1);
  const motifOpts = resolveMotifSequenceOpts(res);
  useResultSequenceStore.getState().startSequence({
    sequenceId: `seq_${lvl.id}_${Date.now()}`,
    isVictory: res.isVictory,
    starsEarned: res.starsEarned,
    xpGained: res.xpGained,
    coinsGained: res.coinsGained,
    stonesGained: res.stonesGained ?? 0,
    chapterId: lvl.chapterId,
    ...motifOpts,
    previousCoins: prev.coins,
    previousStars: calculateTotalStars(prev.completedLevels),
    previousWinStreak: prev.winStreak ?? 0,
    nextWinStreak: res.nextEconomy.winStreak ?? 0,
    defeatReason: res.defeatReason,
    fromLevelNumber: lvl.number,
    toLevelNumber,
    chapterUnlocked: true,
    advancePawn: res.isVictory && toLevelNumber !== null,
    openedNewObjective: opts?.openedNewObjective,
  });
}
