// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { createPoint } from '@fourandsquare/game-core';
import { useGameSession } from './session/useGameSession.js';
import { FakeClock, FakeRandom, FakeScheduler } from './testUtils/fakePorts.js';

describe('useGameSession lastAiMove Tracking', () => {
  it('exposes the last AI move and clears it upon the next human move', () => {
    const clock = new FakeClock();
    const scheduler = new FakeScheduler();
    const random = new FakeRandom(0.5);

    const { result } = renderHook(() =>
      useGameSession({ nbRow: 4, nbCol: 4 }, { vsAi: true, ports: { clock, scheduler, random } }),
    );

    // Initial state: no AI move yet
    expect(result.current.lastAiMove).toBeNull();

    // Human plays (0, 0)
    act(() => result.current.play(createPoint(0, 0)));
    expect(result.current.lastAiMove).toBeNull();
    expect(result.current.aiThinking).toBe(true);

    // Advance time -> AI move executes
    act(() => scheduler.advanceTime(950));
    expect(result.current.aiThinking).toBe(false);

    // Session now exposes the AI's last move
    const aiMove = result.current.lastAiMove;
    expect(aiMove).not.toBeNull();
    expect(typeof aiMove?.row).toBe('number');
    expect(typeof aiMove?.col).toBe('number');

    // Human plays next move at (2, 2) -> lastAiMove is cleared
    act(() => result.current.play(createPoint(2, 2)));
    expect(result.current.lastAiMove).toBeNull();
  });

  it('clears lastAiMove upon session restart', () => {
    const clock = new FakeClock();
    const scheduler = new FakeScheduler();
    const random = new FakeRandom(0.5);

    const { result } = renderHook(() =>
      useGameSession({ nbRow: 4, nbCol: 4 }, { vsAi: true, ports: { clock, scheduler, random } }),
    );

    act(() => result.current.play(createPoint(0, 0)));
    act(() => scheduler.advanceTime(950));
    expect(result.current.lastAiMove).not.toBeNull();

    act(() => result.current.restart());
    expect(result.current.lastAiMove).toBeNull();
  });
});
