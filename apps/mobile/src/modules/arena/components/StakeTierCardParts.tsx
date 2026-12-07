import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import ExploreOutlinedIcon from '@mui/icons-material/ExploreOutlined';
import HandshakeOutlinedIcon from '@mui/icons-material/HandshakeOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import MilitaryTechOutlinedIcon from '@mui/icons-material/MilitaryTechOutlined';
import MonetizationOnOutlinedIcon from '@mui/icons-material/MonetizationOnOutlined';
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined';
import type { ArenaStakeTierId } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import styles from './ArenaStyles.module.scss';

function TierIcon({ tierId }: { readonly tierId: ArenaStakeTierId }): ReactNode {
  const sx = { fontSize: 20, color: 'var(--tier-accent)' };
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
    <Box className={styles.tierCrestBanner}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, minWidth: 0 }}>
        <span className={styles.trayIconBadge}>
          <TierIcon tierId={tierId} />
        </span>
        <Typography variant="subtitle2" noWrap sx={{ fontWeight: 900, letterSpacing: '0.02em' }}>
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

export function TierAmountsRow({
  stake,
  pot,
}: {
  readonly stake: number;
  readonly pot: number;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, width: '100%' }}>
      <Box className={styles.tierPotHero}>
        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 800 }}>
          {t('arena.potWinLabel')}
        </Typography>
        <Typography
          variant="h5"
          sx={{
            fontWeight: 900,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.5,
            color: 'var(--tier-accent)',
          }}
        >
          <EmojiEventsOutlinedIcon sx={{ fontSize: 20 }} />
          {pot}
        </Typography>
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'center' }}>
        <span className={styles.tierStakePill}>
          <span>{t('arena.stakeLabel')} :</span>
          <MonetizationOnOutlinedIcon sx={{ fontSize: 15, color: 'var(--tier-accent)' }} />
          <span>{stake}</span>
        </span>
      </Box>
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
