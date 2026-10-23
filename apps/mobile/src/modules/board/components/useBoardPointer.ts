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
  readonly disabled?: boolean;
}

function handlePointerDown(e: PointerEvent<HTMLCanvasElement>, opts: UseBoardPointerOptions): void {
  e.preventDefault();
  const { state, layout, canvasRef, pressedRef, scheduleRender, disabled } = opts;
  if (disabled || state.endResult.isGameOver || !canvasRef.current) return;
  const rect = canvasRef.current.getBoundingClientRect();
  const pt = pixelToNearestPoint(e.clientX - rect.left, e.clientY - rect.top, layout);
  if (pt && isCellFree(state.grid, pt)) {
    try {
      canvasRef.current.setPointerCapture(e.pointerId);
    } catch {
      // Ignored
    }
    pressedRef.current = pt;
    scheduleRender();
  }
}

function handlePointerMove(e: PointerEvent<HTMLCanvasElement>, opts: UseBoardPointerOptions): void {
  const { state, layout, canvasRef, pressedRef, scheduleRender, disabled } = opts;
  if (disabled || !pressedRef.current || !canvasRef.current) return;
  const rect = canvasRef.current.getBoundingClientRect();
  const cur = pixelToNearestPoint(e.clientX - rect.left, e.clientY - rect.top, layout);
  const valid = cur && isCellFree(state.grid, cur) ? cur : null;
  const same = valid?.row === pressedRef.current.row && valid?.col === pressedRef.current.col;
  if (!same) {
    pressedRef.current = valid;
    scheduleRender();
  }
}

function handlePointerUp(e: PointerEvent<HTMLCanvasElement>, opts: UseBoardPointerOptions): void {
  e.preventDefault();
  const { canvasRef, pressedRef, onPlay, scheduleRender, disabled, state } = opts;
  const target = pressedRef.current;
  pressedRef.current = null;
  scheduleRender();
  try {
    if (canvasRef.current?.hasPointerCapture(e.pointerId)) {
      canvasRef.current.releasePointerCapture(e.pointerId);
    }
  } catch {
    // Ignored
  }
  if (!disabled && target && isCellFree(state.grid, target)) {
    onPlay(target);
  }
}

export function useBoardPointer(options: UseBoardPointerOptions) {
  return {
    onDown: (e: PointerEvent<HTMLCanvasElement>) => handlePointerDown(e, options),
    onMove: (e: PointerEvent<HTMLCanvasElement>) => handlePointerMove(e, options),
    onUp: (e: PointerEvent<HTMLCanvasElement>) => handlePointerUp(e, options),
    onCancel: () => {
      options.pressedRef.current = null;
      options.scheduleRender();
    },
  };
}
