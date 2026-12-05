import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ExploreOutlinedIcon from '@mui/icons-material/ExploreOutlined';
import HandshakeOutlinedIcon from '@mui/icons-material/HandshakeOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import MilitaryTechOutlinedIcon from '@mui/icons-material/MilitaryTechOutlined';
import MonetizationOnOutlinedIcon from '@mui/icons-material/MonetizationOnOutlined';
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined';
import type { ArenaStakeTierId } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';

function TierIcon({ tierId }: { readonly tierId: ArenaStakeTierId }): ReactNode {
  const sx = { fontSize: 22, color: 'var(--tier-accent)' };
  if (tierId === 'friendly') return <HandshakeOutlinedIcon sx={sx} />;
  if (tierId === 'discovery') return <ExploreOutlinedIcon sx={sx} />;
  return tierId === 'classic' ? (
    <MilitaryTechOutlinedIcon sx={sx} />
  ) : (
    <WorkspacePremiumOutlinedIcon sx={sx} />
  );
}

export function TierCardHeader({
  tierId,
  titleKey,
  locked,
}: {
  readonly tierId: ArenaStakeTierId;
  readonly titleKey: string;
  readonly locked: boolean;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
        <TierIcon tierId={tierId} />
        <Typography variant="subtitle1" sx={{ fontWeight: 900 }}>
          {t(titleKey)}
        </Typography>
      </Box>
      {locked ? (
        <LockOutlinedIcon fontSize="small" color="warning" />
      ) : (
        <CheckCircleOutlineIcon fontSize="small" sx={{ color: 'var(--tier-accent)' }} />
      )}
    </Box>
  );
}

function AmountColumn({
  label,
  value,
  icon,
  align = 'left',
}: {
  readonly label: string;
  readonly value: number;
  readonly icon?: ReactNode;
  readonly align?: 'left' | 'right';
}): ReactNode {
  return (
    <Box sx={{ textAlign: align }}>
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ fontWeight: 700, display: 'block' }}
      >
        {label}
      </Typography>
      <Typography
        variant="h5"
        sx={{
          fontWeight: 900,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 0.4,
          color: align === 'right' ? 'var(--tier-accent)' : 'text.primary',
        }}
      >
        {icon}
        {value}
      </Typography>
    </Box>
  );
}

export function TierAmountsRow({
  stake,
  pot,
}: {
  readonly stake: number;
  readonly pot: number;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 1 }}>
      <AmountColumn
        label={t('arena.stakeLabel')}
        value={stake}
        icon={<MonetizationOnOutlinedIcon sx={{ fontSize: 18, color: 'var(--tier-accent)' }} />}
      />
      <AmountColumn label={t('arena.potWinLabel')} value={pot} align="right" />
    </Box>
  );
}

export function TierConditionNote({
  reason,
  minXp,
  stake,
}: {
  readonly reason?: string;
  readonly minXp: number;
  readonly stake: number;
}): ReactNode {
  const { t } = useTranslation();
  const label = !reason
    ? t('arena.tierUnlocked')
    : reason === 'insufficient_xp'
      ? t('arena.tierLockedXp', { xp: minXp })
      : t('arena.insufficientCoins', { stake });
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
      {reason && <LockOutlinedIcon sx={{ fontSize: 14, color: 'warning.main' }} />}
      <Typography
        variant="caption"
        color={reason ? 'warning.main' : 'text.secondary'}
        sx={{ fontWeight: 700 }}
      >
        {label}
      </Typography>
    </Box>
  );
}
