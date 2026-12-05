import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildInitialSerializedState } from '../services/inMemoryWorld.js';
import type { ArenaRoom } from '../model/index.js';
import { useArenaOptimisticState } from './useArenaOptimisticState.js';
import { useArenaTimers } from './useArenaTimers.js';

const mockEffects = vi.fn();
const mockAddAnim = vi.fn();
const mockClaimTimeout = vi.fn().mockResolvedValue({ room: null, serverNowMs: 0 });

vi.mock('./useArenaMatchEffects.js', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./useArenaMatchEffects.js')>();
  return {
    ...actual,
    emitArenaRoomEffects: (...args: unknown[]) => mockEffects(...args),
    syncArenaWalletOnUpdate: vi.fn().mockResolvedValue(undefined),
    useArenaBoardEffects: () => ({
      animations: [],
      effectsHandler: vi.fn(),
      addAnimation: mockAddAnim,
    }),
  };
});

vi.mock('../services/resolveTransport.js', () => ({
  resolveArenaTransport: () => ({
    claimTimeout: mockClaimTimeout,
    heartbeat: vi.fn().mockResolvedValue({ room: null, serverNowMs: 0 }),
  }),
}));

function makePlayingRoom(overrides: Partial<ArenaRoom> = {}): ArenaRoom {
  const cfg = {
    stakeTier: 'discovery' as const,
    gridSize: 5 as const,
    turnSeconds: 15 as const,
    targetScore: 3 as const,
  };
  return {
    id: 'room-1',
    code: 'AB23',
    status: 'playing',
    stakeTier: 'discovery',
    stakeAmount: 25,
    potAmount: 50,
    gridSize: 5,
    turnSeconds: 15,
    targetScore: 3,
    hostId: 'p1',
    guestId: 'p2',
    hostPseudo: 'Alice',
    hostAvatar: 'astra',
    guestPseudo: 'Bob',
    guestAvatar: 'cobalt',
    readyHost: true,
    readyGuest: true,
    stateVersion: 1,
    gameState: buildInitialSerializedState(cfg),
    activePlayer: 'player1',
    movesCount: 0,
    turnDeadlineAt: new Date(Date.now() + 15_000).toISOString(),
    consecutiveTimeouts: { player1: 0, player2: 0 },
    disconnectedPlayer: null,
    disconnectDeadlineAt: null,
    endReason: null,
    winner: null,
    settlement: null,
    rematchHostReady: false,
    rematchGuestReady: false,
    rematchRoomCode: null,
    ...overrides,
  };
}

function makeConfirmedNext(
  base: ArenaRoom,
  row: number,
  col: number,
  player: 'player1' | 'player2',
): ArenaRoom {
  const cells = base.gameState.cells.map((r, ri) =>
    ri === row ? r.map((c, ci) => (ci === col ? player : c)) : r,
  );
  const nextActive = player === 'player1' ? 'player2' : 'player1';
  const movesCount = player === 'player1' ? base.movesCount + 1 : base.movesCount;
  return {
    ...base,
    stateVersion: base.stateVersion + 1,
    activePlayer: nextActive,
    movesCount,
    gameState: { ...base.gameState, cells, activePlayer: nextActive, movesCount },
  };
}

describe('useArenaOptimisticState & useArenaTimers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('applies local optimistic move immediately and reconciles without duplicate effects', () => {
    const { result } = renderHook(() => useArenaOptimisticState('AB23', vi.fn()));
    const r1 = makePlayingRoom();
    act(() => result.current.applyRoomUpdate(r1));

    act(() => {
      const payload = result.current.applyLocalOptimisticMove({ row: 1, col: 2 }, 'player1', 'm-1');
      expect(payload).toEqual({
        roomId: 'room-1',
        clientMoveId: 'm-1',
        playerRole: 'player1',
        move: { row: 1, col: 2 },
        baseStateVersion: 1,
      });
    });

    expect(result.current.room?.gameState.cells[1]?.[2]).toBe('player1');
    expect(result.current.pendingPoints).toEqual([{ row: 1, col: 2 }]);
    expect(mockEffects).toHaveBeenCalledTimes(1);

    act(() => result.current.applyRoomUpdate(makeConfirmedNext(r1, 1, 2, 'player1')));
    expect(result.current.pendingPoints).toEqual([]);
    expect(result.current.room?.stateVersion).toBe(2);
    expect(mockEffects).toHaveBeenCalledTimes(2);
    const [effectPrev, effectNext] = mockEffects.mock.calls[1] as [ArenaRoom, ArenaRoom];
    expect(effectPrev.gameState.cells[1]?.[2]).toBe('player1');
    expect(effectNext.gameState.cells[1]?.[2]).toBe('player1');
  });

  it('rolls back optimistic move and triggers point_shake on server rejection', () => {
    const { result } = renderHook(() => useArenaOptimisticState('AB23', vi.fn()));
    act(() => result.current.applyRoomUpdate(makePlayingRoom()));
    act(() => {
      result.current.applyLocalOptimisticMove({ row: 0, col: 0 }, 'player1', 'm-fail');
    });
    expect(result.current.room?.gameState.cells[0]?.[0]).toBe('player1');

    act(() => result.current.rollbackLocalPendingMove('m-fail'));
    expect(result.current.room?.gameState.cells[0]?.[0]).toBe('empty');
    expect(result.current.pendingPoints).toEqual([]);
    expect(mockAddAnim).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'point_shake', point: { row: 0, col: 0 } }),
    );
  });

  it('deduplicates repeated or stale broadcast moves and reconciles with postgres update', () => {
    const { result } = renderHook(() => useArenaOptimisticState('AB23', vi.fn()));
    const r1 = makePlayingRoom({
      activePlayer: 'player2',
      gameState: { ...makePlayingRoom().gameState, activePlayer: 'player2' },
    });
    act(() => result.current.applyRoomUpdate(r1));

    const bcast = {
      roomId: 'room-1',
      clientMoveId: 'm-opp',
      playerRole: 'player2' as const,
      move: { row: 2, col: 2 },
      baseStateVersion: 1,
    };
    act(() => {
      result.current.handleBroadcastMove(bcast);
      result.current.handleBroadcastMove(bcast);
      result.current.handleBroadcastMove({
        ...bcast,
        clientMoveId: 'm-stale',
        baseStateVersion: 0,
        move: { row: 3, col: 3 },
      });
    });

    expect(result.current.pendingPoints).toEqual([{ row: 2, col: 2 }]);
    expect(mockEffects).toHaveBeenCalledTimes(1);

    act(() => result.current.applyRoomUpdate(makeConfirmedNext(r1, 2, 2, 'player2')));
    expect(result.current.pendingPoints).toEqual([]);
    expect(result.current.room?.gameState.cells[2]?.[2]).toBe('player2');
  });

  it('freezes turn timer and suppresses claimTimeout while move is pending', () => {
    vi.useFakeTimers();
    const pastDeadline = new Date(Date.now() - 500).toISOString();
    const room = makePlayingRoom({ turnDeadlineAt: pastDeadline });
    const { rerender } = renderHook(
      ({ pending }: { pending: boolean }) =>
        useArenaTimers({
          room,
          sessionToken: 'tok',
          serverOffsetMs: 0,
          isMovePending: pending,
          onRoomSync: vi.fn(),
        }),
      { initialProps: { pending: true } },
    );
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(mockClaimTimeout).not.toHaveBeenCalled();

    rerender({ pending: false });
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(mockClaimTimeout).toHaveBeenCalledTimes(1);
  });
});
