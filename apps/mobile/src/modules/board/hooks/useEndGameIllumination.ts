import { useEffect, useState } from 'react';
import { isReducedMotionPreferred } from '../animations/index.js';
import type { BoardIllumination } from '../draw/index.js';

export const END_GAME_ILLUMINATION_MS = 1800;

export interface UseEndGameIlluminationOptions {
  readonly isGameOver: boolean;
  readonly winner: 'player1' | 'player2' | null;
  readonly isVictory: boolean;
  readonly durationMs?: number;
  readonly immediate?: boolean;
  readonly resetKey: string | number;
}

export interface EndGameIlluminationState {
  readonly illumination: BoardIllumination | null;
  readonly isModalReady: boolean;
}

const INITIAL_STATE: EndGameIlluminationState = {
  illumination: null,
  isModalReady: false,
};

function buildIllumination(
  winner: 'player1' | 'player2' | null,
  progress: number,
  isVictory: boolean,
): BoardIllumination | null {
  if (!winner) return null;
  return { winner, progress, isVictory };
}

function shouldSkipIllumination(immediate: boolean, durationMs: number): boolean {
  return immediate || isReducedMotionPreferred() || durationMs <= 0;
}

function startIlluminationLoop(
  params: {
    readonly winner: 'player1' | 'player2' | null;
    readonly isVictory: boolean;
    readonly durationMs: number;
  },
  setState: (state: EndGameIlluminationState) => void,
): () => void {
  const startMs = Date.now();
  let frameId: number | null = null;
  const tick = () => {
    const progress = Math.min(1, (Date.now() - startMs) / params.durationMs);
    if (progress >= 1) {
      setState({ illumination: null, isModalReady: true });
      return;
    }
    setState({
      illumination: buildIllumination(params.winner, progress, params.isVictory),
      isModalReady: false,
    });
    frameId = requestAnimationFrame(tick);
  };
  frameId = requestAnimationFrame(tick);
  return () => {
    if (frameId !== null) cancelAnimationFrame(frameId);
  };
}

export function useEndGameIllumination(
  options: UseEndGameIlluminationOptions,
): EndGameIlluminationState {
  const {
    isGameOver,
    winner,
    isVictory,
    durationMs = END_GAME_ILLUMINATION_MS,
    immediate = false,
    resetKey,
  } = options;
  const [state, setState] = useState<EndGameIlluminationState>(INITIAL_STATE);

  useEffect(() => {
    setState(INITIAL_STATE);
  }, [resetKey]);

  useEffect(() => {
    if (!isGameOver) {
      setState(INITIAL_STATE);
      return;
    }
    if (shouldSkipIllumination(immediate, durationMs)) {
      setState({ illumination: null, isModalReady: true });
      return;
    }
    return startIlluminationLoop({ winner, isVictory, durationMs }, setState);
  }, [isGameOver, winner, isVictory, durationMs, immediate, resetKey]);

  return state;
}
