import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import FavoriteIcon from '@mui/icons-material/Favorite';
import OndemandVideoOutlinedIcon from '@mui/icons-material/OndemandVideoOutlined';
import { useTranslation } from 'react-i18next';
import { RewardedAdButton, useAds } from '../../ads/index.js';
import styles from './ShopStyles.module.scss';

export interface ShopLifeAdCardProps {
  readonly currentLives: number;
  readonly maxLives: number;
  readonly onAdLifeRewarded?: (rect: DOMRect | null) => void;
}

const MEDALLION_SX = {
  height: 60,
  width: '100%',
  mb: 1,
  bgcolor: 'var(--fas-shop-coral-soft)',
  border: '1px solid',
  borderColor: 'var(--fas-shop-coral-border)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 0.5,
  color: 'secondary.main',
} as const;

const CARD_SX = {
  p: 1.5,
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  position: 'relative',
} as const;

const DESC_SX = { display: 'block', lineHeight: 1.3, mt: 0.35, minHeight: 28 } as const;

function ShopLifeAdCardBody(): ReactNode {
  const { t } = useTranslation();
  return (
    <Box>
      <Box className={styles.bonusMedallion} sx={MEDALLION_SX}>
        <OndemandVideoOutlinedIcon sx={{ fontSize: 28 }} />
        <FavoriteIcon sx={{ fontSize: 26 }} />
      </Box>
      <Typography variant="subtitle2" fontWeight={800} noWrap sx={{ lineHeight: 1.2 }}>
        {t('ads.rewarded.shopCardTitle')}
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={DESC_SX}>
        {t('ads.rewarded.shopCardDesc')}
      </Typography>
    </Box>
  );
}

export function ShopLifeAdCard({
  currentLives,
  maxLives,
  onAdLifeRewarded,
}: ShopLifeAdCardProps): ReactNode {
  const { isAvailable, isUnlocked } = useAds();
  if (!isAvailable || !isUnlocked) return null;

  return (
    <Box
      component="article"
      data-testid="shop-card-video-life"
      className={styles.fasCard}
      sx={CARD_SX}
    >
      <ShopLifeAdCardBody />
      <Box sx={{ mt: 1.25 }}>
        <RewardedAdButton
          kind="life"
          placement="shop_lives"
          disabled={currentLives >= maxLives}
          fullWidth
          borderRadius="12px"
          onRewarded={(outcome, rect) => {
            if (outcome.livesAdded > 0) onAdLifeRewarded?.(rect);
          }}
        />
      </Box>
    </Box>
  );
}
