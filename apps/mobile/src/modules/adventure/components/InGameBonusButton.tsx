import type { ReactNode } from 'react';
import Button from '@mui/material/Button';
import type { BonusSlotState } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import { getBonusIcon, getBonusNameKey } from '../services/bonusUi.js';

export interface BonusButtonProps {
  readonly slot: BonusSlotState;
  readonly isHumanTurn: boolean;
  readonly canUndo: boolean;
  readonly emphasize?: boolean;
  readonly onClick: () => void;
}

const PULSE_SX = {
  animation: 'fasLockPulse 1.1s ease-in-out infinite',
  '@keyframes fasLockPulse': {
    '0%, 100%': { boxShadow: '0 0 0 0 rgb(var(--mui-palette-primary-mainChannel) / 0.55)' },
    '50%': { boxShadow: '0 0 0 10px rgb(var(--mui-palette-primary-mainChannel) / 0)' },
  },
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
} as const;

export function InGameBonusButton({
  slot,
  isHumanTurn,
  canUndo,
  emphasize = false,
  onClick,
}: BonusButtonProps): ReactNode {
  const { t } = useTranslation();
  const isDisabled = !isHumanTurn || slot.used || (slot.id === 'undo' && !canUndo);
  const pulse = emphasize && !isDisabled;

  return (
    <Button
      variant={slot.used ? 'outlined' : 'contained'}
      color="primary"
      disabled={isDisabled}
      onClick={onClick}
      data-testid={`in-game-bonus-${slot.id}`}
      data-emphasized={pulse ? 'true' : undefined}
      startIcon={getBonusIcon(slot.id, 'small')}
      sx={{
        minHeight: 44,
        minWidth: 100,
        borderRadius: 3,
        opacity: slot.used ? 0.45 : 1,
        textTransform: 'none',
        fontWeight: 700,
        ...(pulse ? PULSE_SX : {}),
      }}
    >
      {t(getBonusNameKey(slot.id))}
    </Button>
  );
}
