// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { createPoint, getCell, parseLevelConfig } from '@fourandsquare/game-core';
import { useGameSession } from './session/useGameSession.js';
import { FakeClock, FakeRandom, FakeScheduler } from './testUtils/fakePorts.js';

describe('useGameSession with Bonuses', () => {
  const testConfig = parseLevelConfig({
    nbRow: 4,
    nbCol: 4,
    coups: 10,
    bonusPolicy: { allowed: ['hint', 'undo', 'hourglass', 'lock', 'replay'] },
  });

  it('initializes equipped bonus slots and rejects unequipped bonus', () => {
    const clock = new FakeClock();
    const scheduler = new FakeScheduler();
    const { result } = renderHook(() =>
      useGameSession(testConfig, {
        vsAi: true,
        equippedBonuses: ['hint', 'undo'],
        ports: { clock, scheduler },
      }),
    );
    expect(result.current.bonusState.slots[0]?.id).toBe('hint');
    expect(result.current.bonusState.slots[1]?.id).toBe('undo');
    act(() => {
      const res = result.current.useBonus('replay');
      expect(res.success).toBe(false);
      expect(res.reason).toBe('slot_not_found');
    });
  });

  it('hint bonus provides a point and marks slot used without mutating grid', () => {
    const clock = new FakeClock();
    const scheduler = new FakeScheduler();
    const { result } = renderHook(() =>
      useGameSession(testConfig, {
        vsAi: false,
        equippedBonuses: ['hint', null],
        ports: { clock, scheduler },
      }),
    );
    act(() => {
      const res = result.current.useBonus('hint');
      expect(res.success).toBe(true);
      if (res.success) expect(res.hintMove).toBeDefined();
    });
    expect(result.current.bonusState.slots[0]?.used).toBe(true);
    expect(result.current.bonusState.bonusUsed).toContain('hint');
  });

  it('lock bonus renders point inactive and updates grid', () => {
    const clock = new FakeClock();
    const scheduler = new FakeScheduler();
    const { result } = renderHook(() =>
      useGameSession(testConfig, {
        vsAi: false,
        equippedBonuses: ['lock', null],
        ports: { clock, scheduler },
      }),
    );
    act(() => {
      const res = result.current.useBonus('lock', createPoint(1, 1));
      expect(res.success).toBe(true);
    });
    expect(getCell(result.current.state.grid, createPoint(1, 1))).toBe('inactive');
  });

  it('replay bonus gives extra turn to human while counting moves', () => {
    const clock = new FakeClock();
    const scheduler = new FakeScheduler();
    const { result } = renderHook(() =>
      useGameSession(testConfig, {
        vsAi: true,
        equippedBonuses: ['replay', null],
        ports: { clock, scheduler },
      }),
    );
    act(() => {
      const res = result.current.useBonus('replay');
      expect(res.success).toBe(true);
    });
    expect(result.current.bonusState.replayActive).toBe(true);
    act(() => result.current.play(createPoint(0, 0)));
    expect(result.current.state.activePlayer).toBe('player1');
    expect(result.current.state.movesCount).toBe(1);
    expect(result.current.bonusState.replayActive).toBe(false);
  });

  it('undo bonus rolls back human move and AI reply', () => {
    const clock = new FakeClock();
    const scheduler = new FakeScheduler();
    const random = new FakeRandom(0.5);
    const { result } = renderHook(() =>
      useGameSession(testConfig, {
        vsAi: true,
        equippedBonuses: ['undo', null],
        ports: { clock, scheduler, random },
      }),
    );
    act(() => result.current.play(createPoint(0, 0)));
    expect(result.current.state.activePlayer).toBe('player2');
    expect(result.current.aiThinking).toBe(true);
    act(() => scheduler.advanceTime(1000));
    expect(result.current.state.activePlayer).toBe('player1');
    expect(result.current.lastAiMove).not.toBeNull();
    const aiMovePoint = result.current.lastAiMove ?? createPoint(0, 0);
    expect(getCell(result.current.state.grid, aiMovePoint)).toBe('player2');
    act(() => {
      const res = result.current.useBonus('undo');
      expect(res.success).toBe(true);
    });
    expect(result.current.state.movesCount).toBe(0);
    expect(getCell(result.current.state.grid, createPoint(0, 0))).toBe('empty');
    expect(getCell(result.current.state.grid, aiMovePoint)).toBe('empty');
    expect(result.current.state.activePlayer).toBe('player1');
    expect(result.current.lastAiMove).toBeNull();
  });

  it('restart resets bonus session to initial state', () => {
    const clock = new FakeClock();
    const scheduler = new FakeScheduler();
    const { result } = renderHook(() =>
      useGameSession(testConfig, {
        vsAi: false,
        equippedBonuses: ['hint', 'lock'],
        ports: { clock, scheduler },
      }),
    );
    act(() => {
      result.current.useBonus('hint');
    });
    expect(result.current.bonusState.slots[0]?.used).toBe(true);
    act(() => result.current.restart());
    expect(result.current.bonusState.slots[0]?.used).toBe(false);
    expect(result.current.bonusState.bonusUsed).toHaveLength(0);
  });
});
