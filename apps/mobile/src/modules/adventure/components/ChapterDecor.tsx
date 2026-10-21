import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import type { Chapter, LevelNodePosition } from '../model/types.js';

const ChapterDecorPlayer = lazy(() => import('./ChapterDecorPlayer.js'));

const decorLoaders = import.meta.glob<{ default: Record<string, unknown> }>(
  '../../../assets/decor/chapter-*.json',
);

export interface ChapterDecorProps {
  readonly chapter: Chapter;
  readonly positions: readonly LevelNodePosition[];
}

function computeDecorPlacement(positions: readonly LevelNodePosition[]): {
  readonly isRightFree: boolean;
  readonly top: number;
} {
  const targetPos = positions[1] ?? positions[0];
  if (!targetPos) {
    return { isRightFree: false, top: 0 };
  }
  const isRightFree = targetPos.xPercent < 50;
  const top = Math.max(0, targetPos.yOffsetPx - 8);
  return { isRightFree, top };
}

function useChapterDecorData(chapterNumber: number): Record<string, unknown> | null {
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  const decorPath = `../../../assets/decor/chapter-${chapterNumber}.json`;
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

export function ChapterDecor({ chapter, positions }: ChapterDecorProps): ReactNode {
  const data = useChapterDecorData(chapter.number);
  if (!data) return null;

  const { isRightFree, top } = computeDecorPlacement(positions);

  return (
    <Box
      data-testid={`chapter-decor-${chapter.number}`}
      sx={{
        position: 'absolute',
        top,
        ...(isRightFree ? { right: 12 } : { left: 12 }),
        width: 96,
        height: 96,
        zIndex: 2,
        pointerEvents: 'none',
      }}
    >
      <Suspense fallback={null}>
        <ChapterDecorPlayer animationData={data} chapterNumber={chapter.number} />
      </Suspense>
    </Box>
  );
}
