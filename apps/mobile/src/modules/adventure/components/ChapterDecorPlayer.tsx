import { useEffect, useRef, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import lottie from 'lottie-web/build/player/lottie_light.min.js';
import { registerDecor } from '../services/decorCoordinator.js';

export interface ChapterDecorPlayerProps {
  readonly animationData: Record<string, unknown>;
  readonly chapterNumber: number;
}

function useLottieContainer(animationData: Record<string, unknown>, chapterNumber: number) {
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

    if (isReduced) {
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
  }, [animationData, chapterNumber]);

  return containerRef;
}

export function ChapterDecorPlayer({
  animationData,
  chapterNumber,
}: ChapterDecorPlayerProps): ReactNode {
  const containerRef = useLottieContainer(animationData, chapterNumber);

  return (
    <Box
      ref={containerRef}
      data-testid={`chapter-decor-player-${chapterNumber}`}
      sx={{ width: 96, height: 96, display: 'block' }}
    />
  );
}

export default ChapterDecorPlayer;
