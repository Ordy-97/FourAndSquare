// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useTotalTimeCountdown } from './useTotalTimeCountdown.js';

describe('useTotalTimeCountdown', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('stays frozen while paused on mount and starts counting down only after unpause', () => {
    const onTimeUp = vi.fn();
    const { result, rerender } = renderHook(
      ({ paused }: { paused: boolean }) =>
        useTotalTimeCountdown({
          totalTime: 10,
          isGameOver: false,
          paused,
          onTimeUp,
        }),
      { initialProps: { paused: true } },
    );

    expect(result.current).toBe(10);
    act(() => {
      vi.advanceTimersByTime(6000);
    });
    expect(result.current).toBe(10);
    expect(onTimeUp).not.toHaveBeenCalled();

    rerender({ paused: false });
    act(() => {
      vi.advanceTimersByTime(2200);
    });
    expect(result.current).toBe(8);

    rerender({ paused: true });
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(result.current).toBe(8);

    rerender({ paused: false });
    act(() => {
      vi.advanceTimersByTime(8200);
    });
    expect(result.current).toBe(0);
    expect(onTimeUp).toHaveBeenCalledTimes(1);
  });
});
