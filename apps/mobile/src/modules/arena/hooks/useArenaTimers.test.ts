// @vitest-environment happy-dom
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ArenaRoom } from '../model/index.js';
import { buildInitialSerializedState } from '../services/inMemoryWorld.js';
import { useArenaTimers } from './useArenaTimers.js';

const mockClaimTimeout = vi.fn().mockResolvedValue({ room: null, serverNowMs: 0 });

vi.mock('../services/resolveTransport.js', () => ({
  resolveArenaTransport: () => ({
    claimTimeout: mockClaimTimeout,
    heartbeat: vi.fn().mockResolvedValue({ room: null, serverNowMs: 0 }),
  }),
}));

function makeRoom(turnDeadlineAt: string): ArenaRoom {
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
    turnDeadlineAt,
    consecutiveTimeouts: { player1: 0, player2: 0 },
    disconnectedPlayer: null,
    disconnectDeadlineAt: null,
    endReason: null,
    winner: null,
    settlement: null,
    rematchHostReady: false,
    rematchGuestReady: false,
    rematchRoomCode: null,
  };
}

describe('useArenaTimers', () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => vi.useRealTimers());

  it('freezes turn timer and suppresses claimTimeout while move is pending', () => {
    vi.useFakeTimers();
    const room = makeRoom(new Date(Date.now() - 500).toISOString());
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
