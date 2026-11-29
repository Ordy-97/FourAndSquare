import type { ReactNode } from 'react';
import Button from '@mui/material/Button';
import type { BonusSlotState } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import { getBonusIcon, getBonusNameKey } from '../services/bonusUi.js';

export interface BonusButtonProps {
  readonly slot: BonusSlotState;
  readonly isHumanTurn: boolean;
  readonly canUndo: boolean;
  readonly onClick: () => void;
}

export function InGameBonusButton({
  slot,
  isHumanTurn,
  canUndo,
  onClick,
}: BonusButtonProps): ReactNode {
  const { t } = useTranslation();
  const isDisabled = !isHumanTurn || slot.used || (slot.id === 'undo' && !canUndo);

  return (
    <Button
      variant={slot.used ? 'outlined' : 'contained'}
      color="primary"
      disabled={isDisabled}
      onClick={onClick}
      data-testid={`in-game-bonus-${slot.id}`}
      startIcon={getBonusIcon(slot.id, 'small')}
      sx={{
        minHeight: 44,
        minWidth: 100,
        borderRadius: 3,
        opacity: slot.used ? 0.45 : 1,
        textTransform: 'none',
        fontWeight: 700,
      }}
    >
      {t(getBonusNameKey(slot.id))}
    </Button>
  );
}
