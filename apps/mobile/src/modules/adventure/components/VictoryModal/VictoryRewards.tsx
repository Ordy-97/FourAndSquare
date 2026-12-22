import { useEffect, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import type { BonusId } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import { prefersReducedMotion } from '../../../rewards/index.js';
import { CornerstoneIcon } from '../../../sanctuary/index.js';
import { getBonusIcon, getBonusNameKey } from '../../services/bonusUi.js';

export interface VictoryRewardsProps {
  readonly xp?: number;
  readonly coins?: number;
  readonly stonesGained?: number;
  readonly bonusesOffered?: readonly { readonly id: BonusId; readonly count: number }[];
  readonly disableCoinsCountUp?: boolean;
}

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

function useAnimatedCount(target: number): number {
  const [displayed, setDisplayed] = useState(() => (prefersReducedMotion() ? target : 0));
  useEffect(() => {
    if (target <= 0 || prefersReducedMotion()) {
      setDisplayed(target);
      return undefined;
    }
    const start = performance.now();
    const duration = 600;
    let rafId = 0;
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      setDisplayed(Math.round(target * progress));
      if (progress < 1) rafId = window.requestAnimationFrame(step);
    };
    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [target]);
  return displayed;
}

function CoinsTile({
  coins,
  disableCountUp,
}: {
  readonly coins: number;
  readonly disableCountUp?: boolean;
}): ReactNode {
  const { t } = useTranslation();
  const animated = useAnimatedCount(disableCountUp ? 0 : coins);
  const value = disableCountUp ? coins : animated;
  return (
    <Box
      data-testid="result-coins-pill"
      sx={{
        ...TILE_BASE_SX,
        bgcolor: 'var(--fas-rewards-gold-soft)',
        border: '1px solid var(--fas-rewards-gold-border)',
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

function XpTile({ xp }: { readonly xp: number }): ReactNode {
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

function StonesTile({ stonesGained }: { readonly stonesGained: number }): ReactNode {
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

function OfferedBonusChips({
  bonuses,
}: {
  readonly bonuses?: readonly { readonly id: BonusId; readonly count: number }[];
}): ReactNode {
  const { t } = useTranslation();
  if (!bonuses || bonuses.length === 0) return null;
  return (
    <Box sx={{ display: 'flex', gap: 0.75, justifyContent: 'center', flexWrap: 'wrap', mt: 0.75 }}>
      {bonuses.map((b) => (
        <Chip
          key={b.id}
          data-testid={`result-bonus-${b.id}-chip`}
          icon={<Box sx={{ display: 'flex', ml: 0.5 }}>{getBonusIcon(b.id, 'small')}</Box>}
          label={`+${b.count} ${t(getBonusNameKey(b.id))}`}
          color="secondary"
          variant="filled"
          size="small"
        />
      ))}
    </Box>
  );
}

function RewardTilesRow({
  xp,
  coins,
  stonesGained,
  disableCoinsCountUp,
}: Pick<VictoryRewardsProps, 'xp' | 'coins' | 'stonesGained' | 'disableCoinsCountUp'>): ReactNode {
  const showCoins = typeof coins === 'number' && coins > 0;
  const showXp = typeof xp === 'number' && xp > 0;
  const showStones = typeof stonesGained === 'number' && stonesGained > 0;
  if (!showCoins && !showXp && !showStones) return null;
  return (
    <Box
      data-testid="result-rewards-row"
      sx={{ display: 'flex', gap: 0.75, justifyContent: 'center' }}
    >
      {showCoins ? <CoinsTile coins={coins} disableCountUp={disableCoinsCountUp} /> : null}
      {showXp ? <XpTile xp={xp} /> : null}
      {showStones ? <StonesTile stonesGained={stonesGained} /> : null}
    </Box>
  );
}

export function VictoryRewards({
  xp,
  coins,
  stonesGained,
  bonusesOffered,
  disableCoinsCountUp,
}: VictoryRewardsProps): ReactNode {
  const hasBonuses = Boolean(bonusesOffered && bonusesOffered.length > 0);
  const hasTiles = (coins ?? 0) > 0 || (xp ?? 0) > 0 || (stonesGained ?? 0) > 0;
  if (!hasTiles && !hasBonuses) return null;
  return (
    <Box sx={{ mb: 1.25 }}>
      <RewardTilesRow
        xp={xp}
        coins={coins}
        stonesGained={stonesGained}
        disableCoinsCountUp={disableCoinsCountUp}
      />
      <OfferedBonusChips bonuses={bonusesOffered} />
    </Box>
  );
}
