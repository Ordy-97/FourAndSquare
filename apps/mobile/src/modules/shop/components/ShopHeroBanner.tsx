import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import TipsAndUpdatesOutlinedIcon from '@mui/icons-material/TipsAndUpdatesOutlined';
import { useTranslation } from 'react-i18next';
import type { ShopBundleMode } from '../services/index.js';
import { BundleModeSwitcher, HeroGeometricWatermark } from './ShopHeroParts.js';

export interface ShopHeroBannerProps {
  readonly bundleMode: ShopBundleMode;
  readonly onChangeMode: (mode: ShopBundleMode) => void;
}

const HERO_BOX_SX = {
  position: 'relative',
  borderRadius: '22px',
  p: 2,
  mb: 2.5,
  color: 'common.white',
  overflow: 'hidden',
  background: 'var(--fas-shop-hero-bg)',
  boxShadow: 'var(--fas-shop-hero-shadow)',
} as const;

const KICKER_SX = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 0.5,
  px: 1,
  py: 0.25,
  borderRadius: 999,
  bgcolor: 'var(--fas-shop-hero-badge-bg)',
  border: '1px solid',
  borderColor: 'var(--fas-shop-hero-badge-border)',
  mb: 0.75,
} as const;

const TIP_ROW_SX = {
  display: 'flex',
  alignItems: 'center',
  gap: 0.5,
  mt: 0.4,
  mb: 1.5,
  color: 'var(--fas-shop-hero-subtext)',
} as const;

export function ShopHeroBanner({ bundleMode, onChangeMode }: ShopHeroBannerProps): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={HERO_BOX_SX}>
      <HeroGeometricWatermark />
      <Box sx={{ position: 'relative', zIndex: 1 }}>
        <Box sx={KICKER_SX}>
          <AutoAwesomeIcon sx={{ fontSize: 13, color: 'warning.light' }} />
          <Typography
            variant="caption"
            fontWeight={800}
            sx={{ fontSize: '0.62rem', textTransform: 'uppercase' }}
          >
            {t('shop.heroKicker')}
          </Typography>
        </Box>
        <Typography variant="subtitle1" fontWeight={800} sx={{ lineHeight: 1.25 }}>
          {t('shop.heroTitle')}
        </Typography>
        <Box sx={TIP_ROW_SX}>
          <TipsAndUpdatesOutlinedIcon sx={{ fontSize: 14, color: 'warning.light' }} />
          <Typography variant="caption" fontWeight={500}>
            {t('shop.heroTip')}
          </Typography>
        </Box>
        <BundleModeSwitcher bundleMode={bundleMode} onChangeMode={onChangeMode} />
      </Box>
    </Box>
  );
}
