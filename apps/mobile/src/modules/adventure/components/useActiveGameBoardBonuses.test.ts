// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { createGame, parseLevelConfig } from '@fourandsquare/game-core';
import { useEconomyStore } from '../../economy/index.js';
import { useActiveGameBoardBonuses } from './useActiveGameBoardBonuses.js';

describe('useActiveGameBoardBonuses 1-tap lock & undo', () => {
  beforeEach(async () => {
    vi.useFakeTimers();
    await useEconomyStore.getState().reset();
    await useEconomyStore.getState().grantBonus('lock', 2);
  });

  it('highlights opponent threats on startLock, locks in 1 tap, and refunds within 3s undo', () => {
    const cfg = parseLevelConfig({
      nbRow: 4,
      nbCol: 4,
      only: false,
      preList: [
        { point: { row: 0, col: 0 }, player: 'player2' },
        { point: { row: 0, col: 1 }, player: 'player2' },
        { point: { row: 1, col: 0 }, player: 'player2' },
      ],
    });
    const state = createGame(cfg);
    const useBonus = vi.fn(() => ({ success: true }));
    const revertLock = vi.fn();
    const session = { state, useBonus, revertLock } as unknown as Parameters<
      typeof useActiveGameBoardBonuses
    >[0];

    const { result } = renderHook(() => useActiveGameBoardBonuses(session));
    expect(result.current.lockThreatPoints).toEqual([]);

    act(() => result.current.startLock());
    expect(result.current.isLockSelecting).toBe(true);
    expect(result.current.lockThreatPoints).toEqual([{ row: 1, col: 1 }]);

    act(() => result.current.applyLockAt({ row: 1, col: 1 }));
    expect(useBonus).toHaveBeenCalledWith('lock', { row: 1, col: 1 });
    expect(result.current.isLockSelecting).toBe(false);
    expect(result.current.undoableLockPoint).toEqual({ row: 1, col: 1 });
    expect(useEconomyStore.getState().bonusInventory.lock).toBe(1);

    act(() => result.current.undoRecentLock());
    expect(revertLock).toHaveBeenCalledWith({ row: 1, col: 1 });
    expect(result.current.undoableLockPoint).toBeNull();
    expect(useEconomyStore.getState().bonusInventory.lock).toBe(2);

    vi.useRealTimers();
  });

  it('clears undoable lock automatically after 3000ms window', () => {
    const state = createGame(parseLevelConfig({ nbRow: 4, nbCol: 4, only: true }));
    const session = {
      state,
      useBonus: vi.fn(() => ({ success: true })),
      revertLock: vi.fn(),
    } as unknown as Parameters<typeof useActiveGameBoardBonuses>[0];

    const { result } = renderHook(() => useActiveGameBoardBonuses(session));
    act(() => result.current.applyLockAt({ row: 2, col: 2 }));
    expect(result.current.undoableLockPoint).toEqual({ row: 2, col: 2 });

    act(() => {
      vi.advanceTimersByTime(3100);
    });
    expect(result.current.undoableLockPoint).toBeNull();

    vi.useRealTimers();
  });

  it('auto-highlights threats and Lock button up front on double-threat lock puzzles', () => {
    const cfg = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      only: false,
      coups: 1,
      victoryCondition: 'noConcede',
      bonusPolicy: { allowed: ['hint', 'lock'], gifted: { lock: 2 } },
      preList: [
        { point: { row: 0, col: 0 }, player: 'player2' },
        { point: { row: 0, col: 2 }, player: 'player2' },
        { point: { row: 2, col: 0 }, player: 'player2' },
        { point: { row: 1, col: 1 }, player: 'player2' },
        { point: { row: 1, col: 3 }, player: 'player2' },
        { point: { row: 3, col: 1 }, player: 'player2' },
      ],
    });
    const session = {
      state: createGame(cfg),
      bonusState: { bonusUsed: [] },
      useBonus: vi.fn(() => ({ success: true })),
      revertLock: vi.fn(),
    } as unknown as Parameters<typeof useActiveGameBoardBonuses>[0];

    const { result } = renderHook(() => useActiveGameBoardBonuses(session));
    expect(result.current.emphasizeLock).toBe(true);
    expect(result.current.lockPuzzleStep).toBe('lock');
    expect(result.current.lockThreatPoints).toEqual([
      { row: 2, col: 2 },
      { row: 3, col: 3 },
    ]);
  });
});
