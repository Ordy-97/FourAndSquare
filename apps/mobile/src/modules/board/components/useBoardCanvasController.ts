import { useEffect, useMemo, useRef, type RefObject } from 'react';
import type { GameState, Point, VisualAid } from '@fourandsquare/game-core';
import { getVisualAids } from '@fourandsquare/game-core';
import { setDebugSource } from '../debug/index.js';
import { calculateLayout, type BoardLayout } from '../geometry/index.js';
import { useBoardPalette } from '../hooks/index.js';
import type { BoardCanvasProps } from './BoardCanvas.js';
import { useBoardPointer } from './useBoardPointer.js';
import { useBoardScheduler } from './useBoardScheduler.js';
import { useContainerSize } from './useContainerSize.js';

function useVisualAids(state: GameState, showAids: boolean): readonly VisualAid[] {
  return useMemo(
    () => (showAids && !state.endResult.isGameOver ? getVisualAids(state, state.activePlayer) : []),
    [showAids, state],
  );
}

function useBoardLayout(
  containerRef: RefObject<HTMLDivElement | null>,
  state: GameState,
  onLayoutChange?: (layout: BoardLayout) => void,
): BoardLayout {
  const { width, height } = useContainerSize(containerRef);
  const layout = useMemo(
    () => calculateLayout(width, height, state.grid.nbRow, state.grid.nbCol),
    [width, height, state.grid.nbRow, state.grid.nbCol],
  );
  useEffect(() => {
    onLayoutChange?.(layout);
  }, [layout, onLayoutChange]);
  return layout;
}

function useBoardDebugRegistration(
  state: GameState,
  layout: BoardLayout,
  canvasRef: RefObject<HTMLCanvasElement | null>,
  lastAiMove?: Point | null,
): void {
  useEffect(() => {
    if (import.meta.env.DEV) {
      setDebugSource({
        getBoardState: () => state,
        getLayout: () => layout,
        getCanvasElement: () => canvasRef.current,
        getLastAiMove: () => lastAiMove ?? null,
      });
    }
  }, [state, layout, canvasRef, lastAiMove]);
}

export function useBoardCanvasController(props: BoardCanvasProps) {
  const {
    state,
    onPlay,
    showAids = false,
    onLayoutChange,
    animations,
    disabled,
    lastAiMove,
    hintPoint,
  } = props;
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pressedRef = useRef<Point | null>(null);
  const palette = useBoardPalette();
  const layout = useBoardLayout(containerRef, state, onLayoutChange);
  const aids = useVisualAids(state, showAids);

  const scheduleRender = useBoardScheduler({
    canvasRef,
    state,
    layout,
    palette,
    showAids,
    aids,
    pressedRef,
    animations,
    lastAiMove,
    hintPoint,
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

  useBoardDebugRegistration(state, layout, canvasRef, lastAiMove);

  return { containerRef, canvasRef, layout, pointer };
}
