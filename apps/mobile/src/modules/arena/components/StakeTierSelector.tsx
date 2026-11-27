import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import MonetizationOnOutlinedIcon from '@mui/icons-material/MonetizationOnOutlined';
import {
  ARENA_STAKE_TIER_IDS,
  ARENA_STAKE_TIERS,
  canAffordArenaTier,
  type ArenaStakeTierId,
} from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';

const TIER_LABEL_KEY: Readonly<Record<ArenaStakeTierId, string>> = {
  friendly: 'arena.tierFriendly',
  discovery: 'arena.tierDiscovery',
  classic: 'arena.tierClassic',
  elite: 'arena.tierElite',
};

function StakeTierCard({
  tierId,
  selected,
  coins,
  xp,
  onSelect,
}: {
  readonly tierId: ArenaStakeTierId;
  readonly selected: boolean;
  readonly coins: number;
  readonly xp: number;
  readonly onSelect: (id: ArenaStakeTierId) => void;
}): ReactNode {
  const { t } = useTranslation();
  const tier = ARENA_STAKE_TIERS[tierId];
  const afford = canAffordArenaTier(tierId, coins, xp);
  const stakeText =
    tier.stake === 0 ? t('arena.tierFree') : t('arena.tierStakeValue', { stake: tier.stake });
  const cardSx = {
    p: 1.25,
    textAlign: 'left',
    cursor: 'pointer',
    borderWidth: selected ? 2 : 1,
    borderColor: selected ? 'primary.main' : 'divider',
    bgcolor: selected ? 'action.selected' : 'background.paper',
    opacity: afford.allowed ? 1 : 0.72,
    minHeight: 68,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    gap: 0.5,
  } as const;

  return (
    <Paper
      variant="outlined"
      component="button"
      type="button"
      onClick={() => onSelect(tierId)}
      data-testid={`arena-tier-${tierId}`}
      aria-pressed={selected}
      sx={cardSx}
    >
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          width: '100%',
        }}
      >
        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
          {t(TIER_LABEL_KEY[tierId])}
        </Typography>
        {!afford.allowed && <LockOutlinedIcon fontSize="small" color="warning" />}
      </Box>
      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
        {stakeText}
      </Typography>
      {!afford.allowed && afford.reason === 'insufficient_xp' && (
        <Typography variant="caption" color="warning.main">
          {t('arena.tierLockedXp', { xp: tier.minXp })}
        </Typography>
      )}
    </Paper>
  );
}

export function StakeTierSelector({
  stakeTier,
  coins,
  xp,
  onSelect,
}: {
  readonly stakeTier: ArenaStakeTierId;
  readonly coins: number;
  readonly xp: number;
  readonly onSelect: (id: ArenaStakeTierId) => void;
}): ReactNode {
  const { t } = useTranslation();
  const pot = ARENA_STAKE_TIERS[stakeTier].pot;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
          {t('arena.stakeLabel')}
        </Typography>
        {pot > 0 && (
          <Chip
            size="small"
            icon={<MonetizationOnOutlinedIcon />}
            label={t('arena.potValue', { pot })}
            color="warning"
            variant="outlined"
            data-testid="arena-create-pot-chip"
          />
        )}
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
        {ARENA_STAKE_TIER_IDS.map((id) => (
          <StakeTierCard
            key={id}
            tierId={id}
            selected={stakeTier === id}
            coins={coins}
            xp={xp}
            onSelect={onSelect}
          />
        ))}
      </Box>
    </Box>
  );
}
