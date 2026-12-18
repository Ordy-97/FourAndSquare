import { useCallback, useEffect, useRef, useState } from 'react';
import { useEconomyStore } from '../../economy/index.js';
import type { AdventureLevel } from '../model/types.js';
import { getLevelRepository } from '../services/levelRepository.js';
import {
  detectLevelRuleVariants,
  getPrimaryRuleVariantsForLevel,
  getUnseenRuleVariantsForLevel,
  type RuleVariantId,
} from '../services/ruleVariants.js';
import { loadTutorialData, markRuleVariantSeen } from '../storage/tutorialStorage.js';

function useUnseenVariantsLoader(
  level: AdventureLevel,
  hasVariants: boolean,
  completedLevels: Readonly<Record<string, unknown>>,
) {
  const [autoVariants, setAutoVariants] = useState<readonly RuleVariantId[]>([]);
  const [loaded, setLoaded] = useState(() => !hasVariants);

  useEffect(() => {
    if (!hasVariants) return;
    let active = true;
    void Promise.all([getLevelRepository().getChapters(), loadTutorialData()]).then(
      ([chapters, tut]) => {
        if (!active) return;
        const allLevels = chapters.flatMap((c) => c.levels);
        setAutoVariants(
          getUnseenRuleVariantsForLevel({
            level,
            allLevels,
            completedLevels,
            seenRuleVariants: tut.seenRuleVariants,
          }),
        );
        setLoaded(true);
      },
    );
    return () => {
      active = false;
    };
  }, [completedLevels, hasVariants, level]);

  return { autoVariants, setAutoVariants, loaded };
}

export function useNewRulePrompt(level: AdventureLevel) {
  const completedLevels = useEconomyStore((s) => s.completedLevels);
  const hasVariants = detectLevelRuleVariants(level).length > 0;
  const { autoVariants, setAutoVariants, loaded } = useUnseenVariantsLoader(
    level,
    hasVariants,
    completedLevels,
  );
  const [reviewVariants, setReviewVariants] = useState<readonly RuleVariantId[]>([]);
  const openedInAttemptRef = useRef(false);
  if (autoVariants.length > 0) openedInAttemptRef.current = true;
  const primaryVariants = getPrimaryRuleVariantsForLevel(level);

  const dismiss = useCallback(() => {
    if (autoVariants.length > 0) {
      for (const variant of autoVariants) void markRuleVariantSeen(variant);
      setAutoVariants([]);
    }
    setReviewVariants([]);
  }, [autoVariants, setAutoVariants]);

  const openReview = useCallback(() => {
    if (primaryVariants.length > 0) setReviewVariants(primaryVariants);
  }, [primaryVariants]);

  const activeVariants = reviewVariants.length > 0 ? reviewVariants : autoVariants;
  return {
    activeVariants,
    isPending: hasVariants && (!loaded || autoVariants.length > 0),
    isOpen: activeVariants.length > 0,
    hasPrimaryRule: primaryVariants.length > 0,
    openedInAttempt: openedInAttemptRef.current || autoVariants.length > 0,
    dismiss,
    openReview,
  };
}
