import { useCallback, useEffect, useRef } from 'react';
import type { GameState, Point, VisualAid } from '@fourandsquare/game-core';
import type { BoardAnimation } from '../animations/index.js';
import type { BoardPalette } from '../draw/index.js';
import { renderBoard } from '../draw/index.js';
import type { BoardLayout } from '../geometry/index.js';

export interface BoardSchedulerParams {
  readonly canvasRef: React.RefObject<HTMLCanvasElement | null>;
  readonly state: GameState;
  readonly layout: BoardLayout;
  readonly palette: BoardPalette;
  readonly showAids: boolean;
  readonly aids: readonly VisualAid[];
  readonly pressedRef: React.MutableRefObject<Point | null>;
  readonly animations?: readonly BoardAnimation[];
  readonly lastAiMove?: Point | null;
}

export function useBoardScheduler(params: BoardSchedulerParams): () => void {
  const { canvasRef, state, layout, palette, showAids, aids, pressedRef, animations, lastAiMove } =
    params;
  const animFrameRef = useRef<number | null>(null);

  const scheduleRender = useCallback(() => {
    if (animFrameRef.current !== null) cancelAnimationFrame(animFrameRef.current);
    animFrameRef.current = requestAnimationFrame(() => {
      if (!canvasRef.current || layout.width <= 0 || layout.height <= 0) return;
      renderBoard({
        canvas: canvasRef.current,
        state,
        layout,
        palette,
        showAids,
        aids,
        pressedPoint: pressedRef.current,
        animations,
        lastAiMove,
      });
    });
  }, [canvasRef, state, layout, palette, showAids, aids, pressedRef, animations, lastAiMove]);

  useEffect(() => {
    scheduleRender();
    return () => {
      if (animFrameRef.current !== null) cancelAnimationFrame(animFrameRef.current);
    };
  }, [scheduleRender]);

  return scheduleRender;
}
