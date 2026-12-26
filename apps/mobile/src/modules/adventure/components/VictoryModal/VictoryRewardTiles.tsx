import { useEffect, useRef, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import { useTranslation } from 'react-i18next';
import { prefersReducedMotion } from '../../../rewards/index.js';
import { CornerstoneIcon } from '../../../sanctuary/index.js';

const TILE_BASE_SX = {
  flex: 1,
  minWidth: 0,
  px: 1,
  py: 1,
  borderRadius: '14px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 0.25,
} as const;

const PULSE_SX = {
  '@keyframes fasCoinsDoublePop': {
    '0%': { transform: 'scale(1)' },
    '45%': { transform: 'scale(1.08)' },
    '100%': { transform: 'scale(1)' },
  },
  animation: 'fasCoinsDoublePop 420ms ease-out',
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
} as const;

function useAnimatedCoinCount(target: number, disabled: boolean, upgrade: boolean): number {
  const prevTargetRef = useRef(disabled && !upgrade ? target : 0);
  const [displayed, setDisplayed] = useState(() =>
    disabled || prefersReducedMotion() ? target : 0,
  );

  useEffect(() => {
    if ((disabled && !upgrade) || target <= 0 || prefersReducedMotion()) {
      prevTargetRef.current = target;
      setDisplayed(target);
      return undefined;
    }
    const from = upgrade ? prevTargetRef.current : 0;
    const delta = target - from;
    if (delta === 0) {
      setDisplayed(target);
      return undefined;
    }
    const start = performance.now();
    const duration = 600;
    let rafId = 0;
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      setDisplayed(Math.round(from + delta * progress));
      if (progress < 1) rafId = window.requestAnimationFrame(step);
      else prevTargetRef.current = target;
    };
    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [target, disabled, upgrade]);

  return displayed;
}

export function CoinsTile({
  coins,
  disableCountUp,
  animateUpgrade = false,
}: {
  readonly coins: number;
  readonly disableCountUp?: boolean;
  readonly animateUpgrade?: boolean;
}): ReactNode {
  const { t } = useTranslation();
  const value = useAnimatedCoinCount(coins, Boolean(disableCountUp), animateUpgrade);
  return (
    <Box
      data-testid="result-coins-pill"
      data-doubled={animateUpgrade ? 'true' : undefined}
      sx={{
        ...TILE_BASE_SX,
        bgcolor: 'var(--fas-rewards-gold-soft)',
        border: '1px solid var(--fas-rewards-gold-border)',
        ...(animateUpgrade ? PULSE_SX : undefined),
      }}
    >
      <MonetizationOnIcon sx={{ fontSize: 20, color: 'var(--fas-rewards-gold-border)' }} />
      <Typography variant="subtitle2" sx={{ fontWeight: 800, lineHeight: 1.1 }}>
        +{value}
      </Typography>
      <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.68rem' }}>
        {t('rewards.victory.coinsUnit')}
      </Typography>
    </Box>
  );
}

export function XpTile({ xp }: { readonly xp: number }): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      data-testid="result-xp-chip"
      sx={{ ...TILE_BASE_SX, bgcolor: 'var(--fas-rewards-xp-soft)' }}
    >
      <WorkspacePremiumIcon sx={{ fontSize: 20, color: 'primary.main' }} />
      <Typography
        variant="subtitle2"
        sx={{ fontWeight: 800, lineHeight: 1.1, color: 'primary.main' }}
      >
        +{xp}
      </Typography>
      <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.68rem' }}>
        {t('rewards.victory.xpUnit')}
      </Typography>
    </Box>
  );
}

export function StonesTile({ stonesGained }: { readonly stonesGained: number }): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      data-testid="result-stones-pill"
      sx={{
        ...TILE_BASE_SX,
        bgcolor: 'festive.mango.light',
        border: '1px solid',
        borderColor: 'festive.mango.main',
      }}
    >
      <CornerstoneIcon size={20} />
      <Typography variant="subtitle2" sx={{ fontWeight: 800, lineHeight: 1.1 }}>
        +{stonesGained}
      </Typography>
      <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.68rem' }}>
        {t('rewards.victory.stonesUnit')}
      </Typography>
    </Box>
  );
}
