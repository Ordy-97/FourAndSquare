import type { MutableRefObject } from 'react';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import {
  isAdsUnlocked,
  resolveAdsPort,
  trackMetaLevelAchieved,
  trackMetaTutorialCompleted,
  useAdsStore,
} from '../../ads/index.js';
import { useEconomyStore, type EconomyData } from '../../economy/index.js';
import { useSanctuaryStore } from '../../sanctuary/index.js';

export function recordAdventureMetaProgress(
  levelNumber: number,
  isVictory: boolean,
  isFirstWin: boolean,
): void {
  if (!isVictory || !isFirstWin) return;
  if (levelNumber === 1) void trackMetaTutorialCompleted();
  else void trackMetaLevelAchieved(levelNumber);
}

export function recordAdventurePostCommit(
  levelNumber: number,
  prev: EconomyData,
  res: {
    readonly nextEconomy: EconomyData;
    readonly isVictory: boolean;
    readonly isFirstWin: boolean;
  },
): void {
  recordAdventureLevelForAds(prev, res.nextEconomy);
  recordAdventureMetaProgress(levelNumber, res.isVictory, res.isFirstWin);
}

export function recordAdventureLevelForAds(prev: EconomyData, next: EconomyData): void {
  const adsStore = useAdsStore.getState();
  if (!isAdsUnlocked(prev) && isAdsUnlocked(next)) {
    void adsStore.syncUnlock(next, { countSessionLevel: true });
    return;
  }
  void adsStore.recordLevelPlayed(prev);
}

export interface ExitWithInterstitialOptions {
  readonly levelId: string;
  readonly exitingRef: MutableRefObject<boolean>;
  readonly showArenaUnlock: boolean;
  readonly hasOtherOverlay: boolean;
  readonly proceed: () => void;
  readonly proceedCleanToMap: () => void;
}

function hasPendingSanctuaryBuild(): boolean {
  if (!isFeatureEnabled('sanctuaries')) return false;
  return useSanctuaryStore.getState().pendingBuilds.length > 0;
}

export function runExitWithInterstitial(opts: ExitWithInterstitialOptions): void {
  if (opts.exitingRef.current) return;
  const otherPromptShown =
    opts.showArenaUnlock || opts.hasOtherOverlay || hasPendingSanctuaryBuild();
  const adsStore = useAdsStore.getState();
  const input = {
    mode: 'adventure' as const,
    levelId: opts.levelId,
    isFirstLevelOfSession: adsStore.sessionLevelsPlayed <= 1,
    otherPromptShown,
  };
  const progress = { completedLevels: useEconomyStore.getState().completedLevels };

  if (!resolveAdsPort().isAvailable()) {
    void adsStore.maybeShowInterstitial(input, progress);
    opts.proceed();
    return;
  }

  opts.exitingRef.current = true;
  let backgrounded = false;
  void adsStore
    .maybeShowInterstitial(input, progress)
    .then((outcome) => {
      backgrounded = Boolean(outcome.backgrounded);
    })
    .finally(() => {
      opts.exitingRef.current = false;
      if (backgrounded) opts.proceedCleanToMap();
      else opts.proceed();
    });
}
