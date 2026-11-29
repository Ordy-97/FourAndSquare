import { useEffect, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import type { BonusId, Point } from '@fourandsquare/game-core';
import type { useGameSession } from '../../board/index.js';
import { useEconomyStore } from '../../economy/index.js';
import { LockConfirmationBar } from './LockConfirmationBar.js';
import { InGameBonusButtonsRow, InGameBonusFeedbackChips } from './InGameBonusRows.js';

export interface InGameBonusBarProps {
  readonly session: ReturnType<typeof useGameSession>;
  readonly onHintTriggered?: (point: Point) => void;
  readonly isLockSelecting: boolean;
  readonly pendingLockPoint: Point | null;
  readonly onStartLock: () => void;
  readonly onConfirmLock: () => void;
  readonly onCancelLock: () => void;
  readonly onHourglassTriggered?: () => void;
}

function useBonusClickHandler(
  session: ReturnType<typeof useGameSession>,
  props: InGameBonusBarProps,
  setUndoToast: (val: boolean) => void,
) {
  return (id: BonusId) => {
    if (id === 'lock') {
      props.onStartLock();
      return;
    }
    const res = session.useBonus(id);
    if (!res.success) return;
    void useEconomyStore.getState().consumeBonus(id);
    if (id === 'hint' && res.hintMove) props.onHintTriggered?.(res.hintMove);
    if (id === 'undo') setUndoToast(true);
    if (id === 'hourglass') props.onHourglassTriggered?.();
  };
}

function useUndoToast(): [boolean, (val: boolean) => void] {
  const [undoToast, setUndoToast] = useState(false);
  useEffect(() => {
    if (!undoToast) return;
    const timer = setTimeout(() => setUndoToast(false), 1600);
    return () => clearTimeout(timer);
  }, [undoToast]);
  return [undoToast, setUndoToast];
}

export function InGameBonusBar(props: InGameBonusBarProps): ReactNode {
  const { session, isLockSelecting, pendingLockPoint, onConfirmLock, onCancelLock } = props;
  const [undoToast, setUndoToast] = useUndoToast();
  const slots = session.bonusState.slots;
  const isHuman =
    !session.aiThinking &&
    session.state.activePlayer === 'player1' &&
    !session.state.endResult.isGameOver;

  const handleBonusClick = useBonusClickHandler(session, props, setUndoToast);

  if (!slots[0] && !slots[1]) return null;

  return (
    <Box
      data-testid="in-game-bonus-bar"
      sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.75, my: 0.5 }}
    >
      <InGameBonusFeedbackChips
        undoToast={undoToast}
        replayActive={session.bonusState.replayActive}
      />
      {isLockSelecting ? (
        <LockConfirmationBar
          pendingPoint={pendingLockPoint}
          onConfirm={onConfirmLock}
          onCancel={onCancelLock}
        />
      ) : (
        <InGameBonusButtonsRow
          slots={slots}
          isHumanTurn={isHuman}
          canUndo={session.bonusState.history.length > 0}
          onBonusClick={handleBonusClick}
        />
      )}
    </Box>
  );
}
