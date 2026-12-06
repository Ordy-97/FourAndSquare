import { useCallback, useEffect, useState } from 'react';
import { useEconomyStore } from '../../economy/index.js';
import type { AdventureLevel } from '../model/types.js';
import { getLevelRepository } from '../services/levelRepository.js';
import {
  detectLevelRuleVariants,
  getFirstUnseenRuleVariant,
  getPrimaryRuleVariantForLevel,
  type RuleVariantId,
} from '../services/ruleVariants.js';
import { loadTutorialData, markRuleVariantSeen } from '../storage/tutorialStorage.js';

function useUnseenVariantLoader(
  level: AdventureLevel,
  hasVariants: boolean,
  completedLevels: Readonly<Record<string, unknown>>,
) {
  const [autoVariant, setAutoVariant] = useState<RuleVariantId | null>(null);
  const [loaded, setLoaded] = useState(() => !hasVariants);

  useEffect(() => {
    if (!hasVariants) return;
    let active = true;
    void Promise.all([getLevelRepository().getChapters(), loadTutorialData()]).then(
      ([chapters, tut]) => {
        if (!active) return;
        const allLevels = chapters.flatMap((c) => c.levels);
        setAutoVariant(
          getFirstUnseenRuleVariant({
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

  return { autoVariant, setAutoVariant, loaded };
}

export function useNewRulePrompt(level: AdventureLevel) {
  const completedLevels = useEconomyStore((s) => s.completedLevels);
  const hasVariants = detectLevelRuleVariants(level).length > 0;
  const { autoVariant, setAutoVariant, loaded } = useUnseenVariantLoader(
    level,
    hasVariants,
    completedLevels,
  );
  const [reviewVariant, setReviewVariant] = useState<RuleVariantId | null>(null);
  const primaryVariant = getPrimaryRuleVariantForLevel(level);

  const dismiss = useCallback(() => {
    if (autoVariant) {
      void markRuleVariantSeen(autoVariant);
      setAutoVariant(null);
    }
    setReviewVariant(null);
  }, [autoVariant, setAutoVariant]);

  const openReview = useCallback(() => {
    if (primaryVariant) setReviewVariant(primaryVariant);
  }, [primaryVariant]);

  return {
    activeVariant: reviewVariant ?? autoVariant,
    isPending: hasVariants && (!loaded || Boolean(autoVariant)),
    isOpen: Boolean(reviewVariant ?? autoVariant),
    primaryVariant,
    dismiss,
    openReview,
  };
}
