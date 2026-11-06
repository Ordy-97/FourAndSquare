import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import type { AdventureLevel, Chapter, LevelNodePosition } from '../model/types.js';
import {
  CHAPTER_DECOR_SLOTS,
  computeSlotTop,
  isSlotUnlocked,
  type DecorSlotConfig,
} from '../services/decorSlotsConfig.js';

const ChapterDecorPlayer = lazy(() => import('./ChapterDecorPlayer.js'));

const decorLoaders = import.meta.glob<{ default: Record<string, unknown> }>(
  '../../../assets/decor/chapter-*.json',
);

export interface ChapterDecorProps {
  readonly chapter: Chapter;
  readonly positions: readonly LevelNodePosition[];
  readonly isLevelUnlocked?: (level: AdventureLevel) => boolean;
}

function useDecorData(decorKey: string): Record<string, unknown> | null {
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  const decorPath = `../../../assets/decor/${decorKey}.json`;
  const loader = decorLoaders[decorPath];

  useEffect(() => {
    let isMounted = true;
    if (!loader) {
      setData(null);
      return undefined;
    }
    loader()
      .then((mod) => {
        if (!isMounted) return;
        setData(mod.default ?? (mod as unknown as Record<string, unknown>));
      })
      .catch(() => {
        if (isMounted) setData(null);
      });
    return () => {
      isMounted = false;
    };
  }, [loader]);

  return loader ? data : null;
}

interface SingleDecorItemProps {
  readonly slot: DecorSlotConfig;
  readonly positions: readonly LevelNodePosition[];
  readonly isUnlocked: boolean;
}

function SingleDecorItem({ slot, positions, isUnlocked }: SingleDecorItemProps): ReactNode {
  const data = useDecorData(slot.fileKey);
  if (!data) return null;

  const top = computeSlotTop(positions, slot.targetIndex, slot.yOffsetDelta);

  return (
    <Box
      data-testid={`chapter-decor-${slot.id}`}
      sx={{
        position: 'absolute',
        top,
        ...(slot.isRight ? { right: 12 } : { left: 12 }),
        width: 96,
        height: 96,
        zIndex: 2,
        pointerEvents: 'none',
      }}
    >
      <Suspense fallback={null}>
        <ChapterDecorPlayer animationData={data} chapterNumber={slot.id} isUnlocked={isUnlocked} />
      </Suspense>
    </Box>
  );
}

export function ChapterDecor({
  chapter,
  positions,
  isLevelUnlocked,
}: ChapterDecorProps): ReactNode {
  const slots = CHAPTER_DECOR_SLOTS[chapter.number] ?? [];

  return (
    <>
      {slots.map((slot) => (
        <SingleDecorItem
          key={slot.id}
          slot={slot}
          positions={positions}
          isUnlocked={isSlotUnlocked(slot, chapter, isLevelUnlocked)}
        />
      ))}
    </>
  );
}
