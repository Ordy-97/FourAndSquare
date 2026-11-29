import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import type { Point } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';

export interface LockConfirmationBarProps {
  readonly pendingPoint: Point | null;
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
}

export function LockConfirmationBar({
  pendingPoint,
  onConfirm,
  onCancel,
}: LockConfirmationBarProps): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      data-testid="lock-confirmation-bar"
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 1.5,
        p: 0.5,
        borderRadius: 2,
        bgcolor: 'action.selected',
        animation: 'fasFadeIn 180ms ease',
      }}
    >
      <Typography variant="caption" sx={{ fontWeight: 700 }}>
        {pendingPoint
          ? t('adventure.bonuses.lockConfirmPrompt')
          : t('adventure.bonuses.lockPrompt')}
      </Typography>
      {pendingPoint && (
        <IconButton size="small" color="primary" onClick={onConfirm} data-testid="lock-confirm-btn">
          <CheckIcon fontSize="small" />
        </IconButton>
      )}
      <IconButton size="small" color="default" onClick={onCancel} data-testid="lock-cancel-btn">
        <CloseIcon fontSize="small" />
      </IconButton>
    </Box>
  );
}
