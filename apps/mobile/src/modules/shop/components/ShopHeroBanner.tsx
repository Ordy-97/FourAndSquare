import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import LooksOneOutlinedIcon from '@mui/icons-material/LooksOneOutlined';
import TipsAndUpdatesOutlinedIcon from '@mui/icons-material/TipsAndUpdatesOutlined';
import { useTranslation } from 'react-i18next';
import type { ShopBundleMode } from '../services/index.js';
import styles from './ShopStyles.module.scss';

export interface ShopHeroBannerProps {
  readonly bundleMode: ShopBundleMode;
  readonly onChangeMode: (mode: ShopBundleMode) => void;
}

function HeroGeometricWatermark(): ReactNode {
  return (
    <Box
      aria-hidden="true"
      sx={{
        position: 'absolute',
        right: -12,
        top: -12,
        width: 112,
        height: 112,
        pointerEvents: 'none',
        opacity: 0.9,
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          right: 26,
          top: 18,
          width: 44,
          height: 44,
          borderRadius: '6px',
          border: '3px solid',
          borderColor: 'warning.main',
          bgcolor: 'var(--fas-shop-hero-decor-gold)',
        }}
      />
      <Box
        sx={{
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
        }}
      />
    </Box>
  );
}

function ModeSwitchButton({
  active,
  testId,
  onClick,
  children,
}: {
  readonly active: boolean;
  readonly testId: string;
  readonly onClick: () => void;
  readonly children: ReactNode;
}): ReactNode {
  return (
    <ButtonBase
      onClick={onClick}
      data-testid={testId}
      sx={{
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
        bgcolor: active ? 'common.white' : 'transparent',
        color: active ? 'primary.main' : 'var(--fas-shop-hero-subtext)',
        boxShadow: active ? 2 : 0,
      }}
    >
      {children}
    </ButtonBase>
  );
}

function BundleModeSwitcher({ bundleMode, onChangeMode }: ShopHeroBannerProps): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      sx={{
        p: 0.5,
        borderRadius: '16px',
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: 0.65,
        bgcolor: 'var(--fas-shop-switch-track)',
      }}
    >
      <ModeSwitchButton
        active={bundleMode === 'x1'}
        testId="shop-mode-x1"
        onClick={() => onChangeMode('x1')}
      >
        <LooksOneOutlinedIcon sx={{ fontSize: 15 }} />
        {t('shop.modeX1')}
      </ModeSwitchButton>
      <ModeSwitchButton
        active={bundleMode === 'x3'}
        testId="shop-mode-x3"
        onClick={() => onChangeMode('x3')}
      >
        <Box
          component="span"
          sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
        >
          {t('shop.modeX3')}
        </Box>
        <Box
          component="span"
          className={styles.discountBadgeAnim}
          sx={{
            px: 0.6,
            py: 0.2,
            borderRadius: '6px',
            bgcolor: 'var(--fas-shop-gold-badge-bg)',
            color: 'var(--fas-shop-gold-badge-text)',
            fontSize: '0.6rem',
            fontWeight: 900,
            flexShrink: 0,
          }}
        >
          −15%
        </Box>
      </ModeSwitchButton>
    </Box>
  );
}

export function ShopHeroBanner({ bundleMode, onChangeMode }: ShopHeroBannerProps): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      sx={{
        position: 'relative',
        borderRadius: '22px',
        p: 2,
        mb: 2.5,
        color: 'common.white',
        overflow: 'hidden',
        background: 'var(--fas-shop-hero-bg)',
        boxShadow: 'var(--fas-shop-hero-shadow)',
      }}
    >
      <HeroGeometricWatermark />
      <Box sx={{ position: 'relative', zIndex: 1 }}>
        <Box
          sx={{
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
          }}
        >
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
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.5,
            mt: 0.4,
            mb: 1.5,
            color: 'var(--fas-shop-hero-subtext)',
          }}
        >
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
