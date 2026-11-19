import { useEffect, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import RepeatIcon from '@mui/icons-material/Repeat';
import type { BonusId, Point } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import type { useGameSession } from '../../board/index.js';
import { useEconomyStore } from '../../economy/index.js';
import { InGameBonusButton } from './InGameBonusButton.js';
import { LockConfirmationBar } from './LockConfirmationBar.js';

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

function InGameBonusFeedbackChips({
  undoToast,
  replayActive,
}: {
  readonly undoToast: boolean;
  readonly replayActive: boolean;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <>
      {undoToast && (
        <Chip
          label={t('adventure.bonuses.undoFeedback')}
          color="info"
          size="small"
          data-testid="undo-feedback-chip"
          sx={{ fontWeight: 700 }}
        />
      )}
      {replayActive && (
        <Chip
          icon={<RepeatIcon fontSize="small" />}
          label={t('adventure.bonuses.replayFeedback')}
          color="secondary"
          size="small"
          data-testid="replay-active-chip"
          sx={{ fontWeight: 700 }}
        />
      )}
    </>
  );
}

function InGameBonusButtonsRow({
  slots,
  isHumanTurn,
  canUndo,
  onBonusClick,
}: {
  readonly slots: ReturnType<typeof useGameSession>['bonusState']['slots'];
  readonly isHumanTurn: boolean;
  readonly canUndo: boolean;
  readonly onBonusClick: (id: BonusId) => void;
}): ReactNode {
  const slot0 = slots[0];
  const slot1 = slots[1];
  return (
    <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'center' }}>
      {slot0 && (
        <InGameBonusButton
          slot={slot0}
          isHumanTurn={isHumanTurn}
          canUndo={canUndo}
          onClick={() => onBonusClick(slot0.id)}
        />
      )}
      {slot1 && (
        <InGameBonusButton
          slot={slot1}
          isHumanTurn={isHumanTurn}
          canUndo={canUndo}
          onClick={() => onBonusClick(slot1.id)}
        />
      )}
    </Box>
  );
}

export function InGameBonusBar(props: InGameBonusBarProps): ReactNode {
  const { session, isLockSelecting, pendingLockPoint, onConfirmLock, onCancelLock } = props;
  const [undoToast, setUndoToast] = useState(false);
  const slots = session.bonusState.slots;
  const isHumanTurn =
    !session.aiThinking &&
    session.state.activePlayer === 'player1' &&
    !session.state.endResult.isGameOver;

  const handleBonusClick = useBonusClickHandler(session, props, setUndoToast);

  useEffect(() => {
    if (!undoToast) return;
    const timer = setTimeout(() => setUndoToast(false), 1600);
    return () => clearTimeout(timer);
  }, [undoToast]);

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
          isHumanTurn={isHumanTurn}
          canUndo={session.bonusState.history.length > 0}
          onBonusClick={handleBonusClick}
        />
      )}
    </Box>
  );
}
