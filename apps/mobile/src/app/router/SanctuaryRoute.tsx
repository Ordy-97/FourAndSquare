import type { ReactNode } from 'react';
import { Navigate, useParams } from 'react-router';
import { useAdventure } from '../../modules/adventure/index.js';
import { SanctuaryScreen } from '../../modules/sanctuary/index.js';
import { isFeatureEnabled } from '../../shared/config/index.js';

export function SanctuaryRoute(): ReactNode {
  const { chapterId = 'chapter-1' } = useParams();
  const adventure = useAdventure();

  if (!isFeatureEnabled('sanctuaries')) {
    return <Navigate to="/" replace />;
  }
  if (!adventure.isLoaded) return null;

  const pageChapters = adventure.chapters.map((ch) => ({
    id: ch.id,
    number: ch.number,
    colorKey: ch.colorKey,
    unlocked: adventure.isChapterUnlocked(ch),
    sanctuary: ch.sanctuary,
  }));

  return <SanctuaryScreen chapterId={chapterId} chapters={pageChapters} />;
}
