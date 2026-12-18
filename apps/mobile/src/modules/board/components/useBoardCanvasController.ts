import { useEffect, useMemo, useRef, type RefObject } from 'react';
import type { GameState, Point, VisualAid } from '@fourandsquare/game-core';
import { computeCellOwnership, getVisualAids } from '@fourandsquare/game-core';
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
) {
  const containerSize = useContainerSize(containerRef);
  const { width, height } = containerSize;
  const layout = useMemo(
    () => calculateLayout(width, height, state.grid.nbRow, state.grid.nbCol),
    [width, height, state.grid.nbRow, state.grid.nbCol],
  );
  useEffect(() => {
    onLayoutChange?.(layout);
  }, [layout, onLayoutChange]);
  return { layout, containerSize };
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

function useCanvasRenderInputs(
  containerRef: RefObject<HTMLDivElement | null>,
  props: BoardCanvasProps,
) {
  const palette = useBoardPalette();
  const { layout, containerSize } = useBoardLayout(containerRef, props.state, props.onLayoutChange);
  const aids = useVisualAids(props.state, props.showAids ?? false);
  const cellOwnership = useMemo(
    () => computeCellOwnership(props.state),
    [props.state.completedSquares, props.state.grid.nbRow, props.state.grid.nbCol],
  );
  return { palette, layout, containerSize, aids, cellOwnership };
}

export function useBoardCanvasController(props: BoardCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pressedRef = useRef<Point | null>(null);
  const { palette, layout, containerSize, aids, cellOwnership } = useCanvasRenderInputs(
    containerRef,
    props,
  );

  const scheduleRender = useBoardScheduler({
    canvasRef,
    state: props.state,
    layout,
    palette,
    cellOwnership,
    showAids: props.showAids ?? false,
    aids,
    pressedRef,
    animations: props.animations,
    lastAiMove: props.lastAiMove,
    hintPoint: props.hintPoint,
    hintSquare: props.hintSquare,
    pulsingCells: props.pulsingCells,
    pendingPoints: props.pendingPoints,
    illumination: props.illumination,
    suppressCanvasTacticalLabel: props.suppressCanvasTacticalLabel,
  });

  const pointer = useBoardPointer({
    state: props.state,
    layout,
    canvasRef,
    pressedRef,
    onPlay: props.onPlay,
    scheduleRender,
    disabled: props.disabled,
  });

  useBoardDebugRegistration(props.state, layout, canvasRef, props.lastAiMove);
  return { containerRef, canvasRef, layout, containerSize, pointer, aids };
}
