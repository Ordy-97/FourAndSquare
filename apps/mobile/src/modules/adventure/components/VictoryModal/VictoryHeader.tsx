import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import CloseIcon from '@mui/icons-material/Close';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import { useTranslation } from 'react-i18next';

export interface VictoryHeaderProps {
  readonly onClose: () => void;
  readonly closeTestId?: string;
}

const TROPHY_SX = {
  fontSize: 40,
  color: '#F5C518',
  animation: 'fasBounceIn 400ms ease forwards',
};

const CLOSE_BTN_SX = {
  position: 'absolute' as const,
  top: 12,
  right: 12,
  color: 'text.secondary',
  zIndex: 1,
};

export function VictoryHeader({ onClose, closeTestId }: VictoryHeaderProps): ReactNode {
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
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 0.25, mb: 0.25 }}>
        <EmojiEventsIcon data-testid="victory-modal-trophy" sx={TROPHY_SX} />
      </Box>
      <Typography
        variant="h5"
        component="h2"
        data-testid="victory-modal-title"
        sx={{ fontWeight: 'bold', color: 'success.main', textAlign: 'center', mb: 1 }}
      >
        {t('adventure.result.victoryTitle', 'Victory!')}
      </Typography>
    </>
  );
}
