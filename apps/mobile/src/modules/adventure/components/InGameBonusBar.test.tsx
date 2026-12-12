import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import '../../../shared/i18n/index.js';
import type { BonusId, BonusSessionState } from '@fourandsquare/game-core';
import { useEconomyStore } from '../../economy/index.js';
import { InGameBonusBar, type InGameBonusBarProps } from './InGameBonusBar.js';

interface MockSession {
  bonusState: BonusSessionState;
  useBonus: ReturnType<typeof vi.fn>;
  aiThinking: boolean;
  state: {
    activePlayer: string;
    endResult: { isGameOver: boolean };
  };
}

function createMockSession(overrides?: Partial<BonusSessionState>): MockSession {
  const bonusState: BonusSessionState = {
    slots: [
      { id: 'hint', used: false },
      { id: 'undo', used: false },
    ],
    history: [{} as never],
    replayActive: false,
    addedTimeSeconds: 0,
    turnTimerDisabled: false,
    bonusUsed: [],
    ...overrides,
  };

  const useBonus = vi.fn().mockImplementation((id: BonusId) => ({
    success: true,
    bonusId: id,
    hintMove: id === 'hint' ? { row: 1, col: 1 } : undefined,
    gameState: {} as never,
    bonusState: {} as never,
  }));

  return {
    bonusState,
    useBonus,
    aiThinking: false,
    state: {
      activePlayer: 'player1',
      endResult: { isGameOver: false },
    },
  };
}

describe('InGameBonusBar', () => {
  beforeEach(async () => {
    await useEconomyStore.getState().reset();
    await useEconomyStore.getState().grantBonus('hint', 3);
    await useEconomyStore.getState().grantBonus('undo', 2);
  });

  it('renders null when both slots are null', () => {
    const session = createMockSession({ slots: [null, null] });
    const { container } = render(
      <InGameBonusBar
        session={session as unknown as InGameBonusBarProps['session']}
        isLockSelecting={false}
        onStartLock={vi.fn()}
        onCancelLock={vi.fn()}
      />,
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders buttons for equipped bonuses and triggers action on click', () => {
    const session = createMockSession();
    const onHint = vi.fn();
    render(
      <InGameBonusBar
        session={session as unknown as InGameBonusBarProps['session']}
        isLockSelecting={false}
        onHintTriggered={onHint}
        onStartLock={vi.fn()}
        onCancelLock={vi.fn()}
      />,
    );

    const hintBtn = screen.getByTestId('in-game-bonus-hint');
    expect(hintBtn).toBeDefined();

    fireEvent.click(hintBtn);
    expect(session.useBonus).toHaveBeenCalledWith('hint');
    expect(onHint).toHaveBeenCalledWith({ row: 1, col: 1 });
    expect(useEconomyStore.getState().bonusInventory.hint).toBe(2);
  });

  it('disables buttons during AI turn', () => {
    const session = createMockSession();
    session.state.activePlayer = 'player2';

    render(
      <InGameBonusBar
        session={session as unknown as InGameBonusBarProps['session']}
        isLockSelecting={false}
        onStartLock={vi.fn()}
        onCancelLock={vi.fn()}
      />,
    );

    const hintBtn = screen.getByTestId('in-game-bonus-hint');
    expect(hintBtn.getAttribute('disabled')).toBeDefined();
  });

  it('renders lock selection prompt without extra confirm button when isLockSelecting is true', () => {
    const session = createMockSession();
    const onCancel = vi.fn();

    render(
      <InGameBonusBar
        session={session as unknown as InGameBonusBarProps['session']}
        isLockSelecting={true}
        onStartLock={vi.fn()}
        onCancelLock={onCancel}
      />,
    );

    expect(screen.getByTestId('lock-confirmation-bar')).toBeDefined();
    expect(screen.queryByTestId('lock-confirm-btn')).toBeNull();

    fireEvent.click(screen.getByTestId('lock-cancel-btn'));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('highlights Lock button and switches guidance from lock step to block step', () => {
    const session = createMockSession({
      slots: [
        { id: 'lock', used: false },
        { id: 'hint', used: false },
      ],
    });
    const { rerender } = render(
      <InGameBonusBar
        session={session as unknown as InGameBonusBarProps['session']}
        isLockSelecting={false}
        emphasizeLock={true}
        lockPuzzleStep="lock"
        onStartLock={vi.fn()}
        onCancelLock={vi.fn()}
      />,
    );

    expect(screen.getByTestId('lock-puzzle-hint').getAttribute('data-step')).toBe('lock');
    expect(screen.getByTestId('in-game-bonus-lock').getAttribute('data-emphasized')).toBe('true');

    rerender(
      <InGameBonusBar
        session={session as unknown as InGameBonusBarProps['session']}
        isLockSelecting={false}
        emphasizeLock={false}
        lockPuzzleStep="block"
        onStartLock={vi.fn()}
        onCancelLock={vi.fn()}
      />,
    );

    expect(screen.getByTestId('lock-puzzle-hint').getAttribute('data-step')).toBe('block');
    expect(screen.getByTestId('in-game-bonus-lock').getAttribute('data-emphasized')).toBeNull();
  });
});
