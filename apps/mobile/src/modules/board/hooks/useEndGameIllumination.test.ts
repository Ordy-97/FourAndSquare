// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { END_GAME_ILLUMINATION_MS, useEndGameIllumination } from './useEndGameIllumination.js';

function mockReducedMotion(matches: boolean): void {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)' ? matches : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

describe('useEndGameIllumination', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    mockReducedMotion(false);
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      return window.setTimeout(() => cb(Date.now()), 16) as unknown as number;
    });
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation((id) => {
      clearTimeout(id);
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('progresses illumination from 0 to 1 and marks modal ready after 1800ms', () => {
    const { result } = renderHook(
      (props: Parameters<typeof useEndGameIllumination>[0]) => useEndGameIllumination(props),
      {
        initialProps: {
          isGameOver: true,
          winner: 'player1',
          isVictory: true,
          resetKey: 0,
        },
      },
    );

    expect(result.current.isModalReady).toBe(false);

    act(() => {
      vi.advanceTimersByTime(900);
    });
    expect(result.current.isModalReady).toBe(false);
    expect(result.current.illumination?.winner).toBe('player1');
    expect(result.current.illumination?.isVictory).toBe(true);
    expect(result.current.illumination?.progress).toBeGreaterThan(0);
    expect(result.current.illumination?.progress).toBeLessThan(1);

    act(() => {
      vi.advanceTimersByTime(950);
    });
    expect(result.current.isModalReady).toBe(true);
    expect(result.current.illumination).toBeNull();
  });

  it('marks modal ready immediately when prefers-reduced-motion is reduce', () => {
    mockReducedMotion(true);
    const { result } = renderHook(() =>
      useEndGameIllumination({
        isGameOver: true,
        winner: 'player2',
        isVictory: false,
        resetKey: 0,
      }),
    );

    expect(result.current.isModalReady).toBe(true);
    expect(result.current.illumination).toBeNull();
  });

  it('marks modal ready immediately when immediate is true', () => {
    const { result } = renderHook(() =>
      useEndGameIllumination({
        isGameOver: true,
        winner: 'player1',
        isVictory: true,
        immediate: true,
        resetKey: 0,
      }),
    );

    expect(result.current.isModalReady).toBe(true);
    expect(result.current.illumination).toBeNull();
  });

  it('resets illumination and modal readiness when resetKey changes', () => {
    const { result, rerender } = renderHook(
      (props: Parameters<typeof useEndGameIllumination>[0]) => useEndGameIllumination(props),
      {
        initialProps: {
          isGameOver: true,
          winner: 'player1' as 'player1' | 'player2' | null,
          isVictory: true,
          resetKey: 1,
        },
      },
    );

    act(() => {
      vi.advanceTimersByTime(END_GAME_ILLUMINATION_MS + 50);
    });
    expect(result.current.isModalReady).toBe(true);

    rerender({
      isGameOver: false,
      winner: null,
      isVictory: false,
      resetKey: 2,
    });
    expect(result.current.isModalReady).toBe(false);
    expect(result.current.illumination).toBeNull();
  });
});
