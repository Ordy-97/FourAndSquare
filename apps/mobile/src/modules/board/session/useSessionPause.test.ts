// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { parseLevelConfig } from '@fourandsquare/game-core';
import { useGameSession } from './useGameSession.js';

function createChronoConfig() {
  return parseLevelConfig({
    nbRow: 4,
    nbCol: 4,
    only: false,
    iaLevel: 3,
    totalPoint: 2,
    mode: 'chronoTurn',
  });
}

describe('useGameSession pause gating', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('does not trigger chrono turn expiry or accumulate elapsedMs while isPaused is true', () => {
    const config = createChronoConfig();
    const { result, rerender } = renderHook(
      ({ isPaused }: { isPaused: boolean }) =>
        useGameSession(config, {
          vsAi: false,
          chronoSeconds: 5,
          isPaused,
          ports: {
            clock: { now: () => Date.now() },
            scheduler: {
              setTimeout: (fn, ms) => window.setTimeout(fn, ms),
              clearTimeout: (id) => window.clearTimeout(id as number),
            },
          },
        }),
      { initialProps: { isPaused: true } },
    );

    act(() => {
      vi.advanceTimersByTime(8000);
    });
    expect(result.current.state.activePlayer).toBe('player1');

    rerender({ isPaused: false });
    act(() => {
      vi.advanceTimersByTime(1000);
      result.current.play({ row: 0, col: 0 });
    });
    expect(result.current.state.elapsedMs ?? 0).toBeLessThan(2000);
    expect(result.current.state.activePlayer).toBe('player2');

    act(() => {
      vi.advanceTimersByTime(5100);
    });
    expect(result.current.state.activePlayer).toBe('player1');
  });
});
