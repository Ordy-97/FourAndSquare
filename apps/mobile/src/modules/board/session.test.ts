import { describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { createPoint, getCell } from '@fourandsquare/game-core';
import type { GameSessionEvent } from './session/types.js';
import { useGameSession } from './session/useGameSession.js';
import { FakeClock, FakeRandom, FakeScheduler } from './testUtils/fakePorts.js';

describe('useGameSession with Fake Ports', () => {
  it('schedules AI move after delay and blocks human input during AI turn', () => {
    const clock = new FakeClock();
    const scheduler = new FakeScheduler();
    const random = new FakeRandom(0.5); // delay = 600 + 0.5 * 600 = 900ms

    const { result } = renderHook(() =>
      useGameSession({ nbRow: 4, nbCol: 4 }, { vsAi: true, ports: { clock, scheduler, random } }),
    );

    // Player 1 plays (0, 0)
    act(() => {
      result.current.play(createPoint(0, 0));
    });

    expect(result.current.state.activePlayer).toBe('player2');
    expect(result.current.aiThinking).toBe(true);

    // Human tries to play while AI is thinking: blocked!
    act(() => {
      result.current.play(createPoint(0, 1));
    });
    expect(getCell(result.current.state.grid, createPoint(0, 1))).toBe('empty');

    // Advance 850 ms -> AI has not moved yet
    act(() => {
      scheduler.advanceTime(850);
    });
    expect(result.current.state.activePlayer).toBe('player2');

    // Advance 60 ms -> AI move executes
    act(() => {
      scheduler.advanceTime(60);
    });
    expect(result.current.state.activePlayer).toBe('player1');
    expect(result.current.aiThinking).toBe(false);
  });

  it('triggers skipTurn on chrono expiration in chronoTurn mode', () => {
    const clock = new FakeClock();
    const scheduler = new FakeScheduler();

    const { result } = renderHook(() =>
      useGameSession(
        { nbRow: 4, nbCol: 4, mode: 'chronoTurn' },
        { chronoSeconds: 10, ports: { clock, scheduler } },
      ),
    );

    expect(result.current.state.activePlayer).toBe('player1');

    act(() => {
      scheduler.advanceTime(10000);
    });

    // P1 timed out, now P2's turn
    expect(result.current.state.activePlayer).toBe('player2');
  });

  it('freezes timers and AI during background pause and resumes on foreground', () => {
    const clock = new FakeClock();
    const scheduler = new FakeScheduler();

    const { result } = renderHook(() =>
      useGameSession({ nbRow: 4, nbCol: 4 }, { vsAi: true, ports: { clock, scheduler } }),
    );

    act(() => {
      result.current.play(createPoint(0, 0));
    });

    expect(scheduler.pendingCount).toBe(1);

    // App goes to background
    act(() => {
      Object.defineProperty(document, 'hidden', { value: true, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });

    expect(result.current.status).toBe('paused');
    expect(scheduler.pendingCount).toBe(0);

    // App comes back to foreground
    act(() => {
      Object.defineProperty(document, 'hidden', { value: false, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });

    expect(result.current.status).toBe('playing');
  });

  it('emits squareFormed and bonusTurn events when square is completed', () => {
    const events: GameSessionEvent[] = [];
    const clock = new FakeClock();
    const scheduler = new FakeScheduler();

    const { result } = renderHook(() =>
      useGameSession(
        { nbRow: 4, nbCol: 4 },
        { onEvent: (e) => events.push(e), ports: { clock, scheduler } },
      ),
    );

    // Complete a 1x1 square for P1 (2-player local mode)
    act(() => result.current.play(createPoint(0, 0))); // P1
    act(() => result.current.play(createPoint(3, 3))); // P2
    act(() => result.current.play(createPoint(0, 1))); // P1
    act(() => result.current.play(createPoint(3, 2))); // P2
    act(() => result.current.play(createPoint(1, 0))); // P1
    act(() => result.current.play(createPoint(3, 1))); // P2
    act(() => result.current.play(createPoint(1, 1))); // P1 completes square!

    const squareEvents = events.filter((e) => e.type === 'squareFormed');
    const bonusEvents = events.filter((e) => e.type === 'bonusTurn');

    expect(squareEvents.length).toBeGreaterThanOrEqual(1);
    expect(bonusEvents.length).toBeGreaterThanOrEqual(1);
    expect(result.current.state.activePlayer).toBe('player1'); // bonus turn keeps P1 active!
  });
});
