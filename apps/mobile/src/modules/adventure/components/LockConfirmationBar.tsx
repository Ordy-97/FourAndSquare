import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import CloseIcon from '@mui/icons-material/Close';
import { useTranslation } from 'react-i18next';

export interface LockConfirmationBarProps {
  readonly onCancel: () => void;
}

export function LockConfirmationBar({ onCancel }: LockConfirmationBarProps): ReactNode {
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
        px: 1.5,
        borderRadius: 2,
        bgcolor: 'action.selected',
        animation: 'fasFadeIn 180ms ease',
      }}
    >
      <Typography variant="caption" sx={{ fontWeight: 700 }}>
        {t('adventure.bonuses.lockPrompt')}
      </Typography>
      <IconButton size="small" color="default" onClick={onCancel} data-testid="lock-cancel-btn">
        <CloseIcon fontSize="small" />
      </IconButton>
    </Box>
  );
}
