import { useEffect, useMemo, useRef } from 'react';
import type { Point } from '@fourandsquare/game-core';
import { getVisualAids } from '@fourandsquare/game-core';
import { calculateLayout } from '../geometry/index.js';
import { useBoardPalette } from '../hooks/index.js';
import type { BoardCanvasProps } from './BoardCanvas.js';
import { useBoardPointer } from './useBoardPointer.js';
import { useBoardScheduler } from './useBoardScheduler.js';
import { useContainerSize } from './useContainerSize.js';

export function useBoardCanvasController(props: BoardCanvasProps) {
  const { state, onPlay, showAids = false, onLayoutChange, animations, disabled } = props;
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pressedRef = useRef<Point | null>(null);
  const palette = useBoardPalette();
  const { width, height } = useContainerSize(containerRef);

  const layout = useMemo(
    () => calculateLayout(width, height, state.grid.nbRow, state.grid.nbCol),
    [width, height, state.grid.nbRow, state.grid.nbCol],
  );

  useEffect(() => {
    onLayoutChange?.(layout);
  }, [layout, onLayoutChange]);

  const aids = useMemo(
    () => (showAids && !state.endResult.isGameOver ? getVisualAids(state, state.activePlayer) : []),
    [showAids, state],
  );

  const scheduleRender = useBoardScheduler({
    canvasRef,
    state,
    layout,
    palette,
    showAids,
    aids,
    pressedRef,
    animations,
  });

  const pointer = useBoardPointer({
    state,
    layout,
    canvasRef,
    pressedRef,
    onPlay,
    scheduleRender,
    disabled,
  });

  return { containerRef, canvasRef, layout, pointer };
}
