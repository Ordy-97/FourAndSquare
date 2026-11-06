import { useEffect, useRef, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import lottie from 'lottie-web/build/player/lottie_light.min.js';
import { registerDecor } from '../services/decorCoordinator.js';

export interface ChapterDecorPlayerProps {
  readonly animationData: Record<string, unknown>;
  readonly chapterNumber: number | string;
  readonly isUnlocked?: boolean;
}

function useLottieContainer(
  animationData: Record<string, unknown>,
  chapterNumber: number | string,
  isUnlocked = true,
) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;

    const anim = lottie.loadAnimation({
      container: el,
      renderer: 'svg',
      loop: true,
      autoplay: false,
      animationData,
    });

    const isReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (isReduced || !isUnlocked) {
      anim.goToAndStop(0, true);
      return () => anim.destroy();
    }

    const unregister = registerDecor(`chapter-${chapterNumber}`, el, (play) => {
      if (play) anim.play();
      else anim.pause();
    });

    return () => {
      unregister();
      anim.destroy();
    };
  }, [animationData, chapterNumber, isUnlocked]);

  return containerRef;
}

export function ChapterDecorPlayer({
  animationData,
  chapterNumber,
  isUnlocked = true,
}: ChapterDecorPlayerProps): ReactNode {
  const containerRef = useLottieContainer(animationData, chapterNumber, isUnlocked);

  return (
    <Box
      ref={containerRef}
      data-testid={`chapter-decor-player-${chapterNumber}`}
      sx={{
        width: 96,
        height: 96,
        display: 'block',
        filter: isUnlocked ? 'none' : 'grayscale(100%) opacity(0.35)',
        transition: 'filter 0.3s ease-in-out',
      }}
    />
  );
}

export default ChapterDecorPlayer;
