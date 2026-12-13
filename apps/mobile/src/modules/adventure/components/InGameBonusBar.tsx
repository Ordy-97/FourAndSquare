import { useEffect, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import type { BonusId, Point } from '@fourandsquare/game-core';
import type { useGameSession } from '../../board/index.js';
import { useEconomyStore } from '../../economy/index.js';
import { LockConfirmationBar } from './LockConfirmationBar.js';
import { InGameBonusButtonsRow, InGameBonusFeedbackChips } from './InGameBonusRows.js';

export interface InGameBonusBarProps {
  readonly session: ReturnType<typeof useGameSession>;
  readonly onHintTriggered?: (point: Point) => void;
  readonly isLockSelecting: boolean;
  readonly onStartLock: () => void;
  readonly onCancelLock: () => void;
  readonly onHourglassTriggered?: () => void;
  readonly emphasizeLock?: boolean;
  readonly lockPuzzleStep?: 'lock' | 'block' | null;
}

function LockPuzzleHint({
  step,
  visible,
}: {
  readonly step: 'lock' | 'block' | null;
  readonly visible: boolean;
}): ReactNode {
  const { t } = useTranslation();
  if (!step || !visible) return null;
  const key =
    step === 'block' ? 'adventure.bonuses.lockPuzzleBlockHint' : 'adventure.bonuses.lockPuzzleHint';
  return (
    <Typography
      variant="caption"
      data-testid="lock-puzzle-hint"
      data-step={step}
      sx={{ fontWeight: 800, textAlign: 'center', color: 'primary.main' }}
    >
      {t(key)}
    </Typography>
  );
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
  const {
    session,
    isLockSelecting,
    onCancelLock,
    emphasizeLock = false,
    lockPuzzleStep = null,
  } = props;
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
      <LockPuzzleHint step={lockPuzzleStep} visible={!isLockSelecting && isHuman} />
      {isLockSelecting ? (
        <LockConfirmationBar onCancel={onCancelLock} />
      ) : (
        <InGameBonusButtonsRow
          slots={slots}
          isHumanTurn={isHuman}
          canUndo={session.bonusState.history.length > 0}
          emphasizeLock={emphasizeLock}
          onBonusClick={handleBonusClick}
        />
      )}
    </Box>
  );
}
