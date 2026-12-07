import { useCallback, useEffect, useRef } from 'react';
import type { CellOwnershipGrid, GameState, Point, VisualAid } from '@fourandsquare/game-core';
import type { BoardAnimation } from '../animations/index.js';
import { isReducedMotionPreferred } from '../animations/index.js';
import type { BoardIllumination, BoardPalette } from '../draw/index.js';
import { renderBoard } from '../draw/index.js';
import type { BoardLayout } from '../geometry/index.js';

export interface BoardSchedulerParams {
  readonly canvasRef: React.RefObject<HTMLCanvasElement | null>;
  readonly state: GameState;
  readonly layout: BoardLayout;
  readonly palette: BoardPalette;
  readonly cellOwnership?: CellOwnershipGrid;
  readonly showAids: boolean;
  readonly aids: readonly VisualAid[];
  readonly pressedRef: React.MutableRefObject<Point | null>;
  readonly animations?: readonly BoardAnimation[];
  readonly lastAiMove?: Point | null;
  readonly hintPoint?: Point | null;
  readonly hintSquare?: readonly Point[] | null;
  readonly pulsingCells?: readonly Point[];
  readonly pendingPoints?: readonly Point[];
  readonly illumination?: BoardIllumination | null;
  readonly suppressCanvasTacticalLabel?: boolean;
}

function hasPendingAnimations(animations?: readonly BoardAnimation[]): boolean {
  if (!animations || animations.length === 0) return false;
  const now = Date.now();
  return animations.some((anim) => now < anim.startMs + anim.durationMs);
}

function hasActiveLoop(params: BoardSchedulerParams): boolean {
  const hasHint = Boolean(params.hintPoint) || Boolean(params.hintSquare?.length);
  const hasPulse = Boolean(params.pulsingCells?.length);
  const active = hasHint || hasPulse || hasPendingAnimations(params.animations);
  return active && !isReducedMotionPreferred();
}

function performRender(
  params: BoardSchedulerParams,
  animFrameRef: React.MutableRefObject<number | null>,
  scheduleRender: () => void,
): void {
  const { canvasRef, layout, pressedRef } = params;
  if (!canvasRef.current || layout.width <= 0 || layout.height <= 0) return;
  renderBoard({
    canvas: canvasRef.current,
    state: params.state,
    layout,
    palette: params.palette,
    cellOwnership: params.cellOwnership,
    showAids: params.showAids,
    aids: params.aids,
    pressedPoint: pressedRef.current,
    animations: params.animations,
    lastAiMove: params.lastAiMove,
    hintPoint: params.hintPoint,
    hintSquare: params.hintSquare,
    pulsingCells: params.pulsingCells,
    pendingPoints: params.pendingPoints,
    illumination: params.illumination,
    suppressCanvasTacticalLabel: params.suppressCanvasTacticalLabel,
  });
  if (hasActiveLoop(params)) animFrameRef.current = requestAnimationFrame(scheduleRender);
}

export function useBoardScheduler(params: BoardSchedulerParams): () => void {
  const paramsRef = useRef(params);
  paramsRef.current = params;
  const animFrameRef = useRef<number | null>(null);

  const scheduleRender = useCallback(() => {
    if (animFrameRef.current !== null) cancelAnimationFrame(animFrameRef.current);
    animFrameRef.current = requestAnimationFrame(() => {
      performRender(paramsRef.current, animFrameRef, scheduleRender);
    });
  }, []);

  useEffect(() => {
    scheduleRender();
    return () => {
      if (animFrameRef.current !== null) cancelAnimationFrame(animFrameRef.current);
    };
  }, [
    scheduleRender,
    params.state,
    params.layout,
    params.palette,
    params.cellOwnership,
    params.hintPoint,
    params.hintSquare,
    params.pulsingCells,
    params.pendingPoints,
    params.animations,
    params.illumination,
  ]);

  return scheduleRender;
}
