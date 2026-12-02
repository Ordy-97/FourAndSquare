import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import LooksOneOutlinedIcon from '@mui/icons-material/LooksOneOutlined';
import { useTranslation } from 'react-i18next';
import type { ShopBundleMode } from '../services/index.js';
import styles from './ShopStyles.module.scss';

const WATERMARK_WRAP_SX = {
  position: 'absolute',
  right: -12,
  top: -12,
  width: 112,
  height: 112,
  pointerEvents: 'none',
  opacity: 0.9,
} as const;
const GOLD_SQ_SX = {
  position: 'absolute',
  right: 26,
  top: 18,
  width: 44,
  height: 44,
  borderRadius: '6px',
  border: '3px solid',
  borderColor: 'warning.main',
  bgcolor: 'var(--fas-shop-hero-decor-gold)',
} as const;
const WHITE_SQ_SX = {
  position: 'absolute',
  right: 8,
  top: 46,
  width: 38,
  height: 38,
  borderRadius: '6px',
  border: '2.5px solid',
  borderColor: 'common.white',
  bgcolor: 'var(--fas-shop-hero-decor-fill)',
  opacity: 0.45,
} as const;
const TRACK_SX = {
  p: 0.5,
  borderRadius: '16px',
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: 0.65,
  bgcolor: 'var(--fas-shop-switch-track)',
} as const;
const DISCOUNT_SX = {
  px: 0.6,
  py: 0.2,
  borderRadius: '6px',
  bgcolor: 'var(--fas-shop-gold-badge-bg)',
  color: 'var(--fas-shop-gold-badge-text)',
  fontSize: '0.6rem',
  fontWeight: 900,
  flexShrink: 0,
} as const;
const TRUNCATE_SX = { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } as const;

function getModeBtnSx(active: boolean) {
  return {
    py: 0.75,
    px: 0.75,
    minHeight: 38,
    borderRadius: '12px',
    fontWeight: 800,
    fontSize: '0.72rem',
    whiteSpace: 'nowrap',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 0.5,
    bgcolor: active ? 'background.paper' : 'transparent',
    color: active ? 'primary.main' : 'var(--fas-shop-hero-subtext)',
    boxShadow: active ? 2 : 0,
  } as const;
}

export function HeroGeometricWatermark(): ReactNode {
  return (
    <Box aria-hidden="true" sx={WATERMARK_WRAP_SX}>
      <Box sx={GOLD_SQ_SX} />
      <Box sx={WHITE_SQ_SX} />
    </Box>
  );
}

export function BundleModeSwitcher({
  bundleMode,
  onChangeMode,
}: {
  readonly bundleMode: ShopBundleMode;
  readonly onChangeMode: (mode: ShopBundleMode) => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={TRACK_SX}>
      <ButtonBase
        onClick={() => onChangeMode('x1')}
        data-testid="shop-mode-x1"
        sx={getModeBtnSx(bundleMode === 'x1')}
      >
        <LooksOneOutlinedIcon sx={{ fontSize: 15 }} />
        {t('shop.modeX1')}
      </ButtonBase>
      <ButtonBase
        onClick={() => onChangeMode('x3')}
        data-testid="shop-mode-x3"
        sx={getModeBtnSx(bundleMode === 'x3')}
      >
        <Box component="span" sx={TRUNCATE_SX}>
          {t('shop.modeX3')}
        </Box>
        <Box component="span" className={styles.discountBadgeAnim} sx={DISCOUNT_SX}>
          −15%
        </Box>
      </ButtonBase>
    </Box>
  );
}
