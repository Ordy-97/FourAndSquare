import type { BonusId, GameState } from '@fourandsquare/game-core';
import { analyticsService } from '../../../services/analyticsService.js';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { getShopIntroStage, setShopIntroStage } from '../../../shared/tutorial/index.js';
import { useMotifsStore } from '../../motifs/index.js';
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
import { recordLevelResult } from '../storage/index.js';
import { useResultSequenceStore } from '../store/resultSequenceStore.js';

const MAX_ADVENTURE_LEVEL = 72;

function maybeInitShopIntro(isVictory: boolean, levelNumber: number, prevUnlocked: boolean): void {
  if (!isVictory || levelNumber < 17 || prevUnlocked) return;
  if (getShopIntroStage() === 'none') void setShopIntroStage('claim_free');
}

export interface PlayResultContext {
  readonly history?: readonly GameState[];
  readonly bonusUsed?: readonly BonusId[];
}

function recordAdventureMotifsAndSlots(level: AdventureLevel, res: ApplyLevelResultOutput): void {
  if (!isFeatureEnabled('motifs')) return;
  if (res.detectedMotifs && res.detectedMotifs.length > 0) {
    void useMotifsStore.getState().recordMatchMotifs(res.detectedMotifs, res.attemptId, {
      levelId: level.id,
      mode: 'adventure',
    });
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
  recordAdventureMotifsAndSlots(level, res);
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
  const { number: levelNumber, config: levelConfig, consumesLife } = level;
  const res = applyLevelResult({
    attemptId,
    levelNumber,
    levelConfig,
    consumesLife,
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

export function startResultSequence(
  res: ApplyLevelResultOutput,
  prev: EconomyData,
  lvl: AdventureLevel,
  next?: AdventureLevel | null,
): void {
  const toLevelNumber = lvl.number >= MAX_ADVENTURE_LEVEL ? null : (next?.number ?? lvl.number + 1);
  useResultSequenceStore.getState().startSequence({
    sequenceId: `seq_${lvl.id}_${Date.now()}`,
    isVictory: res.isVictory,
    starsEarned: res.starsEarned,
    xpGained: res.xpGained,
    coinsGained: res.coinsGained,
    previousCoins: prev.coins,
    previousStars: calculateTotalStars(prev.completedLevels),
    previousWinStreak: prev.winStreak ?? 0,
    nextWinStreak: res.nextEconomy.winStreak ?? 0,
    defeatReason: res.defeatReason,
    fromLevelNumber: lvl.number,
    toLevelNumber,
    chapterUnlocked: true,
    autoOpenNext: false,
    advancePawn: res.isFirstWin,
  });
}
