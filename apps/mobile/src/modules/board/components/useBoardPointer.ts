import type { PointerEvent, RefObject } from 'react';
import type { GameState, Point } from '@fourandsquare/game-core';
import { isCellFree } from '@fourandsquare/game-core';
import { pixelToNearestPoint, type BoardLayout } from '../geometry/index.js';

export interface UseBoardPointerOptions {
  readonly state: GameState;
  readonly layout: BoardLayout;
  readonly canvasRef: RefObject<HTMLCanvasElement | null>;
  readonly pressedRef: { current: Point | null };
  readonly onPlay: (point: Point) => void;
  readonly scheduleRender: () => void;
}

function safeCapturePointer(canvas: HTMLCanvasElement, pointerId: number): void {
  try {
    canvas.setPointerCapture(pointerId);
  } catch {
    // Ignored for synthetic pointer events
  }
}

function safeReleasePointer(canvas: HTMLCanvasElement | null, pointerId: number): void {
  try {
    if (canvas?.hasPointerCapture(pointerId)) {
      canvas.releasePointerCapture(pointerId);
    }
  } catch {
    // Ignored for synthetic pointer events
  }
}

export function useBoardPointer(options: UseBoardPointerOptions) {
  const { state, layout, canvasRef, pressedRef, onPlay, scheduleRender } = options;

  const onDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (state.endResult.isGameOver || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const pt = pixelToNearestPoint(e.clientX - rect.left, e.clientY - rect.top, layout);
    if (pt && isCellFree(state.grid, pt)) {
      safeCapturePointer(canvasRef.current, e.pointerId);
      pressedRef.current = pt;
      scheduleRender();
    }
  };

  const onMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!pressedRef.current || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const current = pixelToNearestPoint(e.clientX - rect.left, e.clientY - rect.top, layout);
    const valid = current && isCellFree(state.grid, current) ? current : null;
    const isSame = valid?.row === pressedRef.current.row && valid?.col === pressedRef.current.col;
    if (!isSame) {
      pressedRef.current = valid;
      scheduleRender();
    }
  };

  const onUp = (e: PointerEvent<HTMLCanvasElement>) => {
    const target = pressedRef.current;
    pressedRef.current = null;
    scheduleRender();
    safeReleasePointer(canvasRef.current, e.pointerId);
    if (target && isCellFree(state.grid, target)) {
      onPlay(target);
    }
  };

  const onCancel = () => {
    pressedRef.current = null;
    scheduleRender();
  };

  return { onDown, onMove, onUp, onCancel };
}
