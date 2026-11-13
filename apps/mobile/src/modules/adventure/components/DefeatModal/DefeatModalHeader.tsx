import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import CloseIcon from '@mui/icons-material/Close';
import SentimentVeryDissatisfiedIcon from '@mui/icons-material/SentimentVeryDissatisfied';
import { useTranslation } from 'react-i18next';

export interface DefeatModalHeaderProps {
  readonly onClose: () => void;
  readonly closeTestId?: string;
}

const ICON_WRAPPER_SX = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: '50%',
  color: 'error.main',
  animation:
    'fasShakeX 320ms ease-in-out forwards, fasGlow 1.2s ease-in-out 320ms infinite alternate',
};

const CLOSE_BTN_SX = {
  position: 'absolute' as const,
  top: 12,
  right: 12,
  color: 'text.secondary',
  zIndex: 1,
};

export function DefeatModalHeader({ onClose, closeTestId }: DefeatModalHeaderProps): ReactNode {
  const { t } = useTranslation();
  return (
    <>
      <IconButton
        size="small"
        onClick={onClose}
        aria-label={t('adventure.result.close', 'Fermer')}
        data-testid={closeTestId ?? 'result-close-button'}
        sx={CLOSE_BTN_SX}
      >
        <CloseIcon fontSize="small" />
      </IconButton>
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1, mb: 1 }}>
        <Box data-testid="defeat-modal-icon-wrapper" sx={ICON_WRAPPER_SX}>
          <SentimentVeryDissatisfiedIcon
            data-testid="defeat-modal-icon"
            sx={{ fontSize: 52, color: 'inherit' }}
          />
        </Box>
      </Box>
      <Typography
        variant="h5"
        component="h2"
        id="defeat-modal-title"
        data-testid="defeat-modal-title"
        sx={{ fontWeight: 'bold', color: 'error.main', textAlign: 'center', mb: 1 }}
      >
        {t('adventure.result.defeatTitle', 'Défaite')}
      </Typography>
    </>
  );
}
