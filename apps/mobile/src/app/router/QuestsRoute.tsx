import { useEffect, useState, type ReactNode } from 'react';
import { Navigate } from 'react-router';
import { isFeatureEnabled } from '../../shared/config/index.js';
import { getLevelRepository, type AdventureLevel } from '../../modules/adventure/index.js';
import { useEconomyStore } from '../../modules/economy/index.js';
import { QuestsScreen, type RecommendedQuestLevel } from '../../modules/rewards/index.js';

function pickRecommendedLevel(levels: readonly AdventureLevel[]): RecommendedQuestLevel | null {
  const completed = useEconomyStore.getState().completedLevels;
  const improvable = levels.find((l) => {
    const rec = completed[String(l.number)];
    return rec && rec.stars < 3;
  });
  if (improvable) {
    return {
      levelId: improvable.id,
      levelNumber: improvable.number,
      stars: completed[String(improvable.number)]?.stars ?? 0,
    };
  }
  const next = levels.find((l) => !completed[String(l.number)]);
  return next ? { levelId: next.id, levelNumber: next.number, stars: 0 } : null;
}

export function QuestsRoute(): ReactNode {
  const [recommendedLevel, setRecommendedLevel] = useState<RecommendedQuestLevel | null>(null);
  const completedLevels = useEconomyStore((s) => s.completedLevels);

  useEffect(() => {
    if (!isFeatureEnabled('rewards')) return;
    void getLevelRepository()
      .getAllLevels()
      .then((levels) => setRecommendedLevel(pickRecommendedLevel(levels)));
  }, [completedLevels]);

  if (!isFeatureEnabled('rewards')) return <Navigate to="/" replace />;
  return <QuestsScreen recommendedLevel={recommendedLevel} />;
}
