import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import '../../shared/i18n/index.js';
import { ArenaPlayerPill } from './components/ArenaPlayerPill.js';
import { ArenaReadyDuelView } from './components/ArenaReadyDuelView.js';
import { makeArenaTestRoom } from './arenaTestFixture.js';

describe('Arena player HUD full name & ready duel view', () => {
  it('renders full long player pseudo without truncation and shows timeout dots', () => {
    render(
      <ArenaPlayerPill
        role="player1"
        side="left"
        pseudo="TerminatorProMax20"
        avatarSeed="astra"
        score={2}
        isActive={true}
        isMe={true}
        timeouts={2}
        bubble={null}
        isMuted={false}
        onToggleMute={vi.fn()}
      />,
    );
    const nameEl = screen.getByTestId('arena-player-name-player1');
    expect(nameEl.textContent).toBe('TerminatorProMax20');
    expect(nameEl.className).not.toContain('MuiTypography-noWrap');
    expect(screen.getByTestId('arena-timeouts-player1')).toBeTruthy();
  });

  it('renders ArenaReadyDuelView fighters Vous-first and confirms ready click', () => {
    const onReady = vi.fn().mockResolvedValue(undefined);
    render(
      <ArenaReadyDuelView
        room={makeArenaTestRoom('ready')}
        myRole="player2"
        isOnline={true}
        onReady={onReady}
      />,
    );
    expect(screen.getByTestId('arena-ready-status-player1').textContent).toContain('Prêt');
    expect(screen.getByTestId('arena-ready-status-player2').textContent).toContain('En attente');
    fireEvent.click(screen.getByTestId('arena-ready-btn'));
    expect(onReady).toHaveBeenCalled();
  });
});
