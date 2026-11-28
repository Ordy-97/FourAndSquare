import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import '../../shared/i18n/index.js';
import { ArenaResultDialog } from './components/ArenaResultDialog.js';
import { ArenaScoreHud } from './components/ArenaScoreHud.js';
import { ArenaWaitingLobby } from './components/ArenaWaitingLobby.js';
import { makeArenaTestRoom } from './arenaTestFixture.js';

describe('Arena match & lobby UI components', () => {
  it('renders ArenaWaitingLobby code and ArenaResultDialog with inline Relance bubble', () => {
    const onCancel = vi.fn().mockResolvedValue(undefined);
    render(
      <ArenaWaitingLobby room={makeArenaTestRoom('waiting')} busy={false} onCancel={onCancel} />,
    );
    expect(screen.getByTestId('arena-room-code-display').textContent).toBe('K7M3');
    fireEvent.click(screen.getByTestId('arena-cancel-room-btn'));
    expect(onCancel).toHaveBeenCalled();

    const relanceBubble = {
      id: 'b-relance',
      roomId: 'r1',
      senderId: 'p2',
      senderRole: 'player2' as const,
      messageId: 'play_again' as const,
      createdAt: '',
    };
    render(
      <ArenaResultDialog
        room={makeArenaTestRoom('finished')}
        myRole="player1"
        bubbles={{ player1: null, player2: relanceBubble }}
        onRequestRematch={vi.fn().mockResolvedValue(undefined)}
        onSendRelanceChat={vi.fn().mockResolvedValue(undefined)}
        onBackToArena={vi.fn()}
      />,
    );
    expect(screen.getByTestId('arena-result-payout').textContent).toContain('+200');
    expect(screen.getByTestId('arena-rematch-btn').textContent).toContain('Adversaire prêt');
    expect(screen.getByTestId('arena-result-chat-bubble-player2').textContent).toContain(
      'Relance ?',
    );
  });

  it('orders ArenaScoreHud pills with Vous first and sets dynamic bubble sides', () => {
    const room = makeArenaTestRoom('playing');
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
    render(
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
  });
});
