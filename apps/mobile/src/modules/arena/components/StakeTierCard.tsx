import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import ExploreOutlinedIcon from '@mui/icons-material/ExploreOutlined';
import HandshakeOutlinedIcon from '@mui/icons-material/HandshakeOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import MonetizationOnOutlinedIcon from '@mui/icons-material/MonetizationOnOutlined';
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined';
import {
  ARENA_STAKE_TIERS,
  canAffordArenaTier,
  type ArenaStakeTierId,
} from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import styles from './ArenaStyles.module.scss';

const TIER_META: Readonly<
  Record<ArenaStakeTierId, { readonly labelKey: string; readonly cls: string }>
> = {
  friendly: { labelKey: 'arena.tierFriendly', cls: styles.tierFriendly ?? '' },
  discovery: { labelKey: 'arena.tierDiscovery', cls: styles.tierDiscovery ?? '' },
  classic: { labelKey: 'arena.tierClassic', cls: styles.tierClassic ?? '' },
  elite: { labelKey: 'arena.tierElite', cls: styles.tierElite ?? '' },
};

function TierIcon({ tierId }: { readonly tierId: ArenaStakeTierId }): ReactNode {
  const sx = { fontSize: 18, color: 'var(--tier-accent)' };
  if (tierId === 'friendly') return <HandshakeOutlinedIcon sx={sx} />;
  if (tierId === 'discovery') return <ExploreOutlinedIcon sx={sx} />;
  return tierId === 'classic' ? (
    <EmojiEventsOutlinedIcon sx={sx} />
  ) : (
    <WorkspacePremiumOutlinedIcon sx={sx} />
  );
}

function TierCardHeader({
  tierId,
  locked,
}: {
  readonly tierId: ArenaStakeTierId;
  readonly locked: boolean;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
        <TierIcon tierId={tierId} />
        <Typography variant="subtitle2" sx={{ fontWeight: 900 }}>
          {t(TIER_META[tierId].labelKey)}
        </Typography>
      </Box>
      {locked && <LockOutlinedIcon fontSize="small" color="warning" />}
    </Box>
  );
}

function TierCardFooter({
  stake,
  pot,
}: {
  readonly stake: number;
  readonly pot: number;
}): ReactNode {
  const { t } = useTranslation();
  const stakeText = stake === 0 ? t('arena.tierFree') : t('arena.tierStakeValue', { stake });
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        width: '100%',
        gap: 0.5,
      }}
    >
      <Typography
        variant="caption"
        sx={{ fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 0.35 }}
      >
        {stake > 0 && (
          <MonetizationOnOutlinedIcon sx={{ fontSize: 14, color: 'var(--tier-accent)' }} />
        )}
        {stakeText}
      </Typography>
      {pot > 0 && (
        <Typography
          variant="caption"
          sx={{ fontWeight: 800, color: 'var(--tier-accent)', fontSize: '0.68rem' }}
        >
          {t('arena.tierPotBadge', { pot })}
        </Typography>
      )}
    </Box>
  );
}

export function StakeTierCard(p: {
  readonly tierId: ArenaStakeTierId;
  readonly selected: boolean;
  readonly coins: number;
  readonly xp: number;
  readonly onSelect: (id: ArenaStakeTierId) => void;
}): ReactNode {
  const { t } = useTranslation();
  const tier = ARENA_STAKE_TIERS[p.tierId];
  const afford = canAffordArenaTier(p.tierId, p.coins, p.xp);
  const cls = [styles.tierCard, TIER_META[p.tierId].cls, p.selected ? styles.tierCardSelected : '']
    .filter(Boolean)
    .join(' ');
  const xpLock = !afford.allowed && afford.reason === 'insufficient_xp';
  return (
    <Box
      component="button"
      type="button"
      onClick={() => p.onSelect(p.tierId)}
      data-testid={`arena-tier-${p.tierId}`}
      aria-pressed={p.selected}
      className={cls}
      sx={{ opacity: afford.allowed ? 1 : 0.72 }}
    >
      <TierCardHeader tierId={p.tierId} locked={!afford.allowed} />
      <TierCardFooter stake={tier.stake} pot={tier.pot} />
      {xpLock && (
        <Typography
          variant="caption"
          color="warning.main"
          sx={{ fontWeight: 700, fontSize: '0.68rem' }}
        >
          {t('arena.tierLockedXp', { xp: tier.minXp })}
        </Typography>
      )}
    </Box>
  );
}
