import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import FavoriteIcon from '@mui/icons-material/Favorite';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import { useTranslation } from 'react-i18next';
import { formatCoinsDisplay } from '../services/index.js';
import styles from './ShopStyles.module.scss';

const LIVES_PILL_SX = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 0.6,
  px: 1.1,
  py: 0.5,
  borderRadius: 999,
  bgcolor: 'background.default',
  border: '1px solid',
  borderColor: 'divider',
  minHeight: 34,
} as const;

const COINS_PILL_SX = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 0.5,
  px: 1.15,
  py: 0.65,
  borderRadius: 999,
  bgcolor: 'background.default',
  border: '2px solid',
  borderColor: 'warning.main',
} as const;

const LIVES_NUM_SX = {
  display: 'block',
  fontSize: '0.75rem',
  fontVariantNumeric: 'tabular-nums',
} as const;
const LIVES_CD_SX = {
  display: 'block',
  fontSize: '0.6rem',
  fontWeight: 700,
  color: 'text.secondary',
} as const;

export function LivesBalancePill({
  lives,
  countdown,
  isBouncing,
  onClick,
}: {
  readonly lives: number;
  readonly countdown: string | null;
  readonly isBouncing: boolean;
  readonly onClick: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <ButtonBase
      onClick={onClick}
      className={isBouncing ? styles.pillBounce : undefined}
      sx={LIVES_PILL_SX}
    >
      <FavoriteIcon sx={{ color: 'secondary.main', fontSize: 17 }} />
      <Box sx={{ textAlign: 'left', lineHeight: 1.05 }}>
        <Typography
          variant="caption"
          fontWeight={800}
          data-testid="shop-lives-balance"
          sx={LIVES_NUM_SX}
        >
          {lives}/5
        </Typography>
        <Typography variant="caption" sx={LIVES_CD_SX}>
          {countdown ?? t('shop.fullBtn')}
        </Typography>
      </Box>
    </ButtonBase>
  );
}

export function CoinsBalancePill({
  coins,
  isBouncing,
}: {
  readonly coins: number;
  readonly isBouncing: boolean;
}): ReactNode {
  return (
    <Box className={isBouncing ? styles.pillBounce : undefined} sx={COINS_PILL_SX}>
      <MonetizationOnIcon sx={{ color: 'warning.main', fontSize: 18 }} />
      <Typography
        variant="caption"
        fontWeight={800}
        data-testid="shop-coins-balance"
        sx={{ fontSize: '0.82rem', fontVariantNumeric: 'tabular-nums' }}
      >
        {formatCoinsDisplay(coins)}
      </Typography>
    </Box>
  );
}
