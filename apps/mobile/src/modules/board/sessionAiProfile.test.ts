// @vitest-environment happy-dom
import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import * as gameCore from '@fourandsquare/game-core';
import { createPoint } from '@fourandsquare/game-core';
import { FakeClock, FakeRandom, FakeScheduler } from './testUtils/fakePorts.js';
import { useGameSession } from './session/useGameSession.js';

describe('useGameSession AI Level and Style propagation', () => {
  it('passes numeric config.iaLevel and config.aiStyle to createAi', () => {
    const clock = new FakeClock();
    const scheduler = new FakeScheduler();
    const random = new FakeRandom(0.5);
    const createAiSpy = vi.spyOn(gameCore, 'createAi');

    const { result } = renderHook(() =>
      useGameSession(
        { nbRow: 5, nbCol: 5, iaLevel: 6, aiStyle: 'blocker', only: false },
        { ports: { clock, scheduler, random } },
      ),
    );

    // Human plays to trigger AI turn
    act(() => result.current.play(createPoint(0, 0)));
    expect(result.current.state.activePlayer).toBe('player2');

    // Advance timer so AI move runs
    act(() => scheduler.advanceTime(1000));

    expect(createAiSpy).toHaveBeenCalledWith(6, random, 'blocker');
    createAiSpy.mockRestore();
  });

  it('allows options.aiLevel to override config.iaLevel', () => {
    const clock = new FakeClock();
    const scheduler = new FakeScheduler();
    const random = new FakeRandom(0.5);
    const createAiSpy = vi.spyOn(gameCore, 'createAi');

    const { result } = renderHook(() =>
      useGameSession(
        { nbRow: 5, nbCol: 5, iaLevel: 3, only: false },
        { aiLevel: 'hard', ports: { clock, scheduler, random } },
      ),
    );

    act(() => result.current.play(createPoint(0, 0)));
    act(() => scheduler.advanceTime(1000));

    expect(createAiSpy).toHaveBeenCalledWith('hard', random, 'balanced');
    createAiSpy.mockRestore();
  });

  it('defaults to beginner and balanced when config has no iaLevel/aiStyle', () => {
    const clock = new FakeClock();
    const scheduler = new FakeScheduler();
    const random = new FakeRandom(0.5);
    const createAiSpy = vi.spyOn(gameCore, 'createAi');

    const { result } = renderHook(() =>
      useGameSession({ nbRow: 4, nbCol: 4 }, { vsAi: true, ports: { clock, scheduler, random } }),
    );

    act(() => result.current.play(createPoint(0, 0)));
    act(() => scheduler.advanceTime(1000));

    expect(createAiSpy).toHaveBeenCalledWith('beginner', random, 'balanced');
    createAiSpy.mockRestore();
  });
});
