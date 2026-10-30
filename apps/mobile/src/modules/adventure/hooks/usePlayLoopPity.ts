import { useEffect, useState } from 'react';
import type { AdaptiveTuning } from '@fourandsquare/game-core';
import { computeAdaptiveTuning, resolveAiProfile } from '@fourandsquare/game-core';
import { useEconomyStore } from '../../economy/index.js';
import type { AdventureLevel } from '../model/types.js';
import { getLevelRepository } from '../services/levelRepository.js';
import { resolveNextActiveLevel } from '../services/progression.js';
import { getLevelStats, loadAdventureStats } from '../storage/index.js';

function computePityTuning(level: AdventureLevel): AdaptiveTuning {
  if (level.config.only || level.tutorial.length > 0) {
    return { attackDelta: 0, defenseDelta: 0, hintAfterMs: null };
  }
  const failStreak = getLevelStats(level.id).consecutiveFailures;
  const aiProfile = resolveAiProfile(level.config.iaLevel ?? 0);
  return computeAdaptiveTuning(aiProfile, failStreak, level.adaptiveStart);
}

function resolveTargetLevel(
  all: readonly AdventureLevel[],
  levelNumber: number,
): AdventureLevel | null {
  if (levelNumber >= 22) return null;
  const comp = useEconomyStore.getState().completedLevels;
  return resolveNextActiveLevel(all, comp) ?? all.find((l) => l.number === levelNumber + 1) ?? null;
}

export function usePlayLoopPity(level: AdventureLevel, attemptCount: number) {
  const [adaptiveTuning, setAdaptiveTuning] = useState<AdaptiveTuning>({
    attackDelta: 0,
    defenseDelta: 0,
    hintAfterMs: null,
  });
  const [nextLevel, setNextLevel] = useState<AdventureLevel | null>(null);
  const [allLevels, setAllLevels] = useState<readonly AdventureLevel[]>([]);

  useEffect(() => {
    let mounted = true;
    void loadAdventureStats().then(() => {
      if (mounted) setAdaptiveTuning(computePityTuning(level));
    });
    void getLevelRepository()
      .getAllLevels()
      .then((all) => {
        if (!mounted) return;
        setAllLevels(all);
        setNextLevel(resolveTargetLevel(all, level.number));
      });
    return () => {
      mounted = false;
    };
  }, [level, attemptCount]);

  return { adaptiveTuning, defenseMalus: -adaptiveTuning.defenseDelta, nextLevel, allLevels };
}
