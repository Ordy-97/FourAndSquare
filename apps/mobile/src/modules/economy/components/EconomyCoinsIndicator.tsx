import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import { useTranslation } from 'react-i18next';
import { capsuleSx } from './economyIndicatorStyles.js';

export interface CoinsIndicatorProps {
  readonly coins: number;
  readonly onClick?: () => void;
}

const TEXT_SX = {
  fontWeight: 700,
  fontSize: { xs: '0.7rem', sm: '0.75rem' },
  fontFamily: 'var(--fas-font-heading)',
  whiteSpace: 'nowrap',
} as const;

const COINS_BUTTON_SX = {
  ...capsuleSx,
  position: 'relative',
  cursor: 'pointer',
  font: 'inherit',
  color: 'inherit',
  '&::after': { content: '""', position: 'absolute', inset: '-10px -4px' },
} as const;

export function CoinsIndicator({ coins, onClick }: CoinsIndicatorProps): ReactNode {
  const { t } = useTranslation();
  const content = (
    <>
      <MonetizationOnIcon
        sx={{ fontSize: { xs: 14, sm: 16 }, flexShrink: 0, color: 'warning.main' }}
      />
      <Typography variant="caption" sx={TEXT_SX}>
        {coins}
      </Typography>
    </>
  );
  const aria = t('economy.coinsAria', { count: coins });
  if (!onClick) {
    return (
      <Box sx={capsuleSx} aria-label={aria} data-testid="economy-coins-indicator">
        {content}
      </Box>
    );
  }
  return (
    <ButtonBase
      onClick={onClick}
      sx={COINS_BUTTON_SX}
      aria-label={aria}
      data-testid="economy-coins-indicator"
    >
      {content}
    </ButtonBase>
  );
}
