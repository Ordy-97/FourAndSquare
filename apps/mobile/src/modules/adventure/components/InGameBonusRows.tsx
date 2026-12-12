import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import RepeatIcon from '@mui/icons-material/Repeat';
import type { BonusId } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import type { useGameSession } from '../../board/index.js';
import { InGameBonusButton } from './InGameBonusButton.js';

export function InGameBonusFeedbackChips({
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

export function InGameBonusButtonsRow({
  slots,
  isHumanTurn,
  canUndo,
  emphasizeLock = false,
  onBonusClick,
}: {
  readonly slots: ReturnType<typeof useGameSession>['bonusState']['slots'];
  readonly isHumanTurn: boolean;
  readonly canUndo: boolean;
  readonly emphasizeLock?: boolean;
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
          emphasize={emphasizeLock && slot0.id === 'lock'}
          onClick={() => onBonusClick(slot0.id)}
        />
      )}
      {slot1 && (
        <InGameBonusButton
          slot={slot1}
          isHumanTurn={isHumanTurn}
          canUndo={canUndo}
          emphasize={emphasizeLock && slot1.id === 'lock'}
          onClick={() => onBonusClick(slot1.id)}
        />
      )}
    </Box>
  );
}
