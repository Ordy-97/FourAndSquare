import { useEffect, useState, type ReactNode } from 'react';
import { Navigate } from 'react-router';
import { isFeatureEnabled } from '../../shared/config/index.js';
import { getLevelRepository, type AdventureLevel } from '../../modules/adventure/index.js';
import {
  REWARDS_CONFIG as ECO_REWARDS_CONFIG,
  useEconomyStore,
} from '../../modules/economy/index.js';
import { RewardsScreen, type RewardsScreenChapterInfo } from '../../modules/rewards/index.js';

function computeActiveChapterInfo(levels: readonly AdventureLevel[]): RewardsScreenChapterInfo {
  const completed = useEconomyStore.getState().completedLevels;
  const claimedChests = useEconomyStore.getState().claimedChests;
  const activeLevel = levels.find((l) => !completed[String(l.number)]) ?? levels[levels.length - 1];
  const chapterId = activeLevel?.chapterId ?? 'chapter-1';
  const chapterNum = Number(chapterId.replace('chapter-', '')) || 1;
  const chapterStars = levels
    .filter((l) => l.chapterId === chapterId)
    .reduce((sum, l) => sum + (completed[String(l.number)]?.stars ?? 0), 0);
  return {
    chapterNumber: chapterNum,
    chapterStars,
    requiredStars: ECO_REWARDS_CONFIG.chapterChest.requiredStars,
    claimed: claimedChests.includes(chapterNum),
  };
}

export function RewardsRoute(): ReactNode {
  const [chapterInfo, setChapterInfo] = useState<RewardsScreenChapterInfo | undefined>(undefined);
  const completedLevels = useEconomyStore((s) => s.completedLevels);
  const claimedChests = useEconomyStore((s) => s.claimedChests);

  useEffect(() => {
    if (!isFeatureEnabled('rewards')) return;
    void getLevelRepository()
      .getAllLevels()
      .then((levels) => setChapterInfo(computeActiveChapterInfo(levels)));
  }, [completedLevels, claimedChests]);

  if (!isFeatureEnabled('rewards')) return <Navigate to="/" replace />;
  return <RewardsScreen chapterInfo={chapterInfo} />;
}
