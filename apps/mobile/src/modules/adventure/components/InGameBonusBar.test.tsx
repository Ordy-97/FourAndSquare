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
        pendingLockPoint={null}
        onStartLock={vi.fn()}
        onConfirmLock={vi.fn()}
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
        pendingLockPoint={null}
        onHintTriggered={onHint}
        onStartLock={vi.fn()}
        onConfirmLock={vi.fn()}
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
        pendingLockPoint={null}
        onStartLock={vi.fn()}
        onConfirmLock={vi.fn()}
        onCancelLock={vi.fn()}
      />,
    );

    const hintBtn = screen.getByTestId('in-game-bonus-hint');
    expect(hintBtn.getAttribute('disabled')).toBeDefined();
  });

  it('renders lock confirmation bar when isLockSelecting is true', () => {
    const session = createMockSession();
    const onConfirm = vi.fn();
    const onCancel = vi.fn();

    render(
      <InGameBonusBar
        session={session as unknown as InGameBonusBarProps['session']}
        isLockSelecting={true}
        pendingLockPoint={{ row: 2, col: 2 }}
        onStartLock={vi.fn()}
        onConfirmLock={onConfirm}
        onCancelLock={onCancel}
      />,
    );

    expect(screen.getByTestId('lock-confirmation-bar')).toBeDefined();
    fireEvent.click(screen.getByTestId('lock-confirm-btn'));
    expect(onConfirm).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByTestId('lock-cancel-btn'));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
