import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ARENA_QUICK_CHAT_IDS } from '@fourandsquare/game-core';
import '../../shared/i18n/index.js';
import { frArena } from '../../shared/i18n/locales/fr/arena.js';
import { enArena } from '../../shared/i18n/locales/en/arena.js';
import { ArenaCreateRoomForm } from './components/ArenaCreateRoomForm.js';
import { ArenaProfileGate } from './components/ArenaProfileGate.js';
import { ArenaWaitingLobby } from './components/ArenaWaitingLobby.js';
import { ArenaResultDialog } from './components/ArenaResultDialog.js';
import type { ArenaRoom } from './model/index.js';

function makeFinishedRoom(): ArenaRoom {
  return {
    id: 'r1',
    code: 'K7M3',
    status: 'finished',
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
      isGameOver: true,
      endReason: 'targetScoreReached',
      winner: 'player1',
    },
    activePlayer: 'player1',
    movesCount: 6,
    turnDeadlineAt: null,
    consecutiveTimeouts: { player1: 0, player2: 0 },
    disconnectedPlayer: null,
    disconnectDeadlineAt: null,
    endReason: 'targetScoreReached',
    winner: 'player1',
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

describe('Arena UI components & i18n parity', () => {
  it('has symmetric FR/EN keys and all 10 quick-chat phrases from spec 11.5', () => {
    expect(Object.keys(frArena).sort()).toEqual(Object.keys(enArena).sort());
    expect(Object.keys(frArena.chat).sort()).toEqual([...ARENA_QUICK_CHAT_IDS].sort());
    expect(Object.keys(enArena.chat).sort()).toEqual([...ARENA_QUICK_CHAT_IDS].sort());
    expect(frArena.chat.play_again).toBe('Relance ?');
    expect(enArena.chat.play_again).toBe('Play again ?');
    expect(frArena.chat.faster).toBe('Plus vite stp');
    expect(enArena.chat.faster).toBe('Faster please');
  });

  it('validates nickname and submits ArenaProfileGate', () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<ArenaProfileGate busy={false} isOnline={true} errorCode={null} onSubmit={onSubmit} />);
    expect(screen.getByTestId('arena-welcome-chest-badge').textContent).toContain('400');

    fireEvent.change(screen.getByTestId('arena-pseudo-input'), { target: { value: 'A' } });
    fireEvent.click(screen.getByTestId('arena-register-btn'));
    expect(onSubmit).not.toHaveBeenCalled();

    fireEvent.change(screen.getByTestId('arena-pseudo-input'), { target: { value: 'Alice' } });
    fireEvent.click(screen.getByTestId('arena-avatar-nova'));
    fireEvent.click(screen.getByTestId('arena-register-btn'));
    expect(onSubmit).toHaveBeenCalledWith('Alice', 'nova');
  });

  it('locks Elite tier under 1000 XP and shows pot chip in ArenaCreateRoomForm', () => {
    const onCreate = vi.fn().mockResolvedValue(undefined);
    render(
      <ArenaCreateRoomForm
        coins={2000}
        xp={800}
        busy={false}
        isOnline={true}
        errorCode={null}
        onCreate={onCreate}
      />,
    );
    expect(screen.getByTestId('arena-create-pot-chip').textContent).toContain('50');

    fireEvent.click(screen.getByTestId('arena-tier-elite'));
    expect(screen.getByTestId('arena-afford-warning')).toBeTruthy();
    expect((screen.getByTestId('arena-create-room-btn') as HTMLButtonElement).disabled).toBe(true);

    fireEvent.click(screen.getByTestId('arena-tier-classic'));
    fireEvent.click(screen.getByTestId('arena-grid-5'));
    fireEvent.click(screen.getByTestId('arena-target-3'));
    fireEvent.click(screen.getByTestId('arena-create-room-btn'));
    expect(onCreate).toHaveBeenCalledWith({
      stakeTier: 'classic',
      gridSize: 5,
      turnSeconds: 15,
      targetScore: 3,
    });
  });

  it('renders ArenaWaitingLobby code and ArenaResultDialog payout + opponent-ready rematch', () => {
    const onCancel = vi.fn().mockResolvedValue(undefined);
    const room = makeFinishedRoom();
    render(
      <ArenaWaitingLobby room={{ ...room, status: 'waiting' }} busy={false} onCancel={onCancel} />,
    );
    expect(screen.getByTestId('arena-room-code-display').textContent).toBe('K7M3');
    fireEvent.click(screen.getByTestId('arena-cancel-room-btn'));
    expect(onCancel).toHaveBeenCalled();

    const onRematch = vi.fn().mockResolvedValue(undefined);
    render(
      <ArenaResultDialog
        room={room}
        myRole="player1"
        onRequestRematch={onRematch}
        onSendRelanceChat={vi.fn().mockResolvedValue(undefined)}
        onBackToArena={vi.fn()}
      />,
    );
    expect(screen.getByTestId('arena-result-payout').textContent).toContain('+200');
    expect(screen.getByTestId('arena-rematch-btn').textContent).toContain('Adversaire prêt');
  });
});
