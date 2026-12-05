import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ARENA_QUICK_CHAT_IDS } from '@fourandsquare/game-core';
import '../../shared/i18n/index.js';
import { frArena } from '../../shared/i18n/locales/fr/arena.js';
import { enArena } from '../../shared/i18n/locales/en/arena.js';
import { ArenaCreateRoomForm } from './components/ArenaCreateRoomForm.js';
import { ArenaProfileGate } from './components/ArenaProfileGate.js';

describe('Arena pre-match UI components & i18n parity', () => {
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

  it('walks through 2-step room creation (config -> stake) and locks Elite under 1000 XP', () => {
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
    expect(screen.getByTestId('arena-step-indicator')).toBeTruthy();
    expect(screen.queryByTestId('arena-create-pot-chip')).toBeNull();
    fireEvent.click(screen.getByTestId('arena-grid-5'));
    fireEvent.click(screen.getByTestId('arena-target-3'));
    fireEvent.click(screen.getByTestId('arena-step-next-btn'));

    expect(screen.getByTestId('arena-create-pot-chip').textContent).toContain('50');
    expect(screen.getByTestId('arena-rules-summary').textContent).toContain(
      '5×5 · 15 s · 3 carrés',
    );
    for (const tier of ['discovery', 'classic', 'elite'] as const) {
      fireEvent.click(screen.getByTestId(`arena-tier-${tier}`));
      expect(screen.getByTestId('arena-create-pot-chip').getAttribute('data-tier')).toBe(tier);
      expect(screen.getByTestId('arena-create-room-btn').getAttribute('data-tier')).toBe(tier);
    }
    expect(screen.queryByTestId('arena-tier-friendly')).toBeNull();

    fireEvent.click(screen.getByTestId('arena-tier-elite'));
    expect(screen.getByTestId('arena-afford-warning')).toBeTruthy();
    expect((screen.getByTestId('arena-create-room-btn') as HTMLButtonElement).disabled).toBe(true);

    fireEvent.click(screen.getByTestId('arena-step-back-btn'));
    expect(screen.getByTestId('arena-grid-5').getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(screen.getByTestId('arena-step-next-btn'));
    fireEvent.click(screen.getByTestId('arena-tier-classic'));
    fireEvent.click(screen.getByTestId('arena-create-room-btn'));
    expect(onCreate).toHaveBeenCalledWith({
      stakeTier: 'classic',
      gridSize: 5,
      turnSeconds: 15,
      targetScore: 3,
    });
  });

  it('creates friendly room in 1 step and supports minimal invite profile gate', () => {
    const onCreate = vi.fn().mockResolvedValue(undefined);
    render(
      <ArenaCreateRoomForm
        mode="friendly"
        coins={0}
        xp={0}
        busy={false}
        isOnline={true}
        errorCode={null}
        onCreate={onCreate}
      />,
    );
    expect(screen.queryByTestId('arena-step-indicator')).toBeNull();
    expect(screen.getByTestId('friendly-xp-cap-hint')).toBeTruthy();
    fireEvent.click(screen.getByTestId('arena-create-room-btn'));
    expect(onCreate).toHaveBeenCalledWith({
      stakeTier: 'friendly',
      gridSize: 6,
      turnSeconds: 15,
      targetScore: 0,
    });

    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(
      <ArenaProfileGate
        busy={false}
        isOnline={true}
        errorCode={null}
        minimal={true}
        onSubmit={onSubmit}
      />,
    );
    expect(screen.queryByTestId('arena-welcome-chest-badge')).toBeNull();
    expect(screen.getByTestId('arena-avatar-nova')).toBeTruthy();
    fireEvent.change(screen.getAllByTestId('arena-pseudo-input')[0] as HTMLInputElement, {
      target: { value: 'InviteUser' },
    });
    fireEvent.click(screen.getAllByTestId('arena-register-btn')[0] as HTMLButtonElement);
    expect(onSubmit).toHaveBeenCalledWith('InviteUser', 'astra');

    fireEvent.click(screen.getByTestId('arena-avatar-nova'));
    fireEvent.click(screen.getAllByTestId('arena-register-btn')[0] as HTMLButtonElement);
    expect(onSubmit).toHaveBeenLastCalledWith('InviteUser', 'nova');
  });
});
