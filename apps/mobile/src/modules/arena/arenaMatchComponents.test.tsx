import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import '../../shared/i18n/index.js';
import { ArenaResultDialog } from './components/ArenaResultDialog.js';
import { ArenaScoreHud } from './components/ArenaScoreHud.js';
import { ArenaWaitingLobby } from './components/ArenaWaitingLobby.js';
import type { ArenaRoom } from './model/index.js';

function makeRoom(status: 'waiting' | 'playing' | 'finished'): ArenaRoom {
  return {
    id: 'r1',
    code: 'K7M3',
    status,
    stakeTier: 'classic',
    stakeAmount: 200,
    potAmount: 400,
    gridSize: 5,
    turnSeconds: 15,
    targetScore: 3,
    hostId: 'p1',
    guestId: 'p2',
    hostPseudo: 'Alice',
    hostAvatar: 'astra',
    guestPseudo: 'Bob',
    guestAvatar: 'cobalt',
    stateVersion: 10,
    gameState: {
      gridSize: 5,
      turnSeconds: 15,
      targetScore: 3,
      cells: Array.from({ length: 5 }, () => Array.from({ length: 5 }, () => 'empty' as const)),
      activePlayer: 'player1',
      movesCount: 6,
      scores: { player1: 3, player2: 1 },
      completedSquares: [],
      isGameOver: status === 'finished',
      endReason: status === 'finished' ? 'targetScoreReached' : null,
      winner: status === 'finished' ? 'player1' : null,
    },
    activePlayer: 'player1',
    movesCount: 6,
    turnDeadlineAt: null,
    consecutiveTimeouts: { player1: 0, player2: 0 },
    disconnectedPlayer: null,
    disconnectDeadlineAt: null,
    endReason: status === 'finished' ? 'targetScoreReached' : null,
    winner: status === 'finished' ? 'player1' : null,
    settlement: {
      tierId: 'classic',
      stakeAmount: 200,
      potAmount: 400,
      winner: 'player1',
      reason: 'targetScoreReached',
      player1: { coinsPayout: 400, coinsNet: 200, xpGain: 150 },
      player2: { coinsPayout: 0, coinsNet: -200, xpGain: 10 },
    },
    rematchHostReady: false,
    rematchGuestReady: true,
    rematchRoomCode: null,
  };
}

describe('Arena match & lobby UI components', () => {
  it('renders ArenaWaitingLobby code and ArenaResultDialog payout + opponent-ready rematch', () => {
    const onCancel = vi.fn().mockResolvedValue(undefined);
    render(<ArenaWaitingLobby room={makeRoom('waiting')} busy={false} onCancel={onCancel} />);
    expect(screen.getByTestId('arena-room-code-display').textContent).toBe('K7M3');
    fireEvent.click(screen.getByTestId('arena-cancel-room-btn'));
    expect(onCancel).toHaveBeenCalled();

    render(
      <ArenaResultDialog
        room={makeRoom('finished')}
        myRole="player1"
        onRequestRematch={vi.fn().mockResolvedValue(undefined)}
        onSendRelanceChat={vi.fn().mockResolvedValue(undefined)}
        onBackToArena={vi.fn()}
      />,
    );
    expect(screen.getByTestId('arena-result-payout').textContent).toContain('+200');
    expect(screen.getByTestId('arena-rematch-btn').textContent).toContain('Adversaire prêt');
  });

  it('orders ArenaScoreHud pills with Vous first and sets dynamic bubble sides', () => {
    const room = makeRoom('playing');
    const chat = {
      player1: {
        id: 'c1',
        roomId: 'r1',
        senderId: 'p1',
        senderRole: 'player1' as const,
        messageId: 'hello' as const,
        createdAt: '',
      },
      player2: {
        id: 'c2',
        roomId: 'r1',
        senderId: 'p2',
        senderRole: 'player2' as const,
        messageId: 'well_played' as const,
        createdAt: '',
      },
    };
    const { rerender } = render(
      <ArenaScoreHud
        room={room}
        myRole="player2"
        turnRemainingMs={12000}
        bubbles={chat}
        isMuted={false}
        onToggleMute={vi.fn()}
      />,
    );
    expect(
      screen
        .getByTestId('arena-player-pill-player2')
        .compareDocumentPosition(screen.getByTestId('arena-player-pill-player1')) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(screen.getByTestId('arena-chat-bubble-player2').getAttribute('data-side')).toBe('left');
    expect(screen.getByTestId('arena-chat-bubble-player1').getAttribute('data-side')).toBe('right');

    rerender(
      <ArenaScoreHud
        room={room}
        myRole="player1"
        turnRemainingMs={12000}
        bubbles={chat}
        isMuted={false}
        onToggleMute={vi.fn()}
      />,
    );
    expect(
      screen
        .getByTestId('arena-player-pill-player1')
        .compareDocumentPosition(screen.getByTestId('arena-player-pill-player2')) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(screen.getByTestId('arena-chat-bubble-player1').getAttribute('data-side')).toBe('left');
    expect(screen.getByTestId('arena-chat-bubble-player2').getAttribute('data-side')).toBe('right');
  });
});
