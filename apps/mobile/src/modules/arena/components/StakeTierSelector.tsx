import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import {
  ARENA_STAKE_TIER_IDS,
  ARENA_STAKE_TIERS,
  type ArenaStakeTierId,
} from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import { StakeTierCard } from './StakeTierCard.js';
import styles from './ArenaStyles.module.scss';

function PotBanner({ stakeTier }: { readonly stakeTier: ArenaStakeTierId }): ReactNode {
  const { t } = useTranslation();
  const tier = ARENA_STAKE_TIERS[stakeTier];
  if (tier.pot <= 0) {
    return (
      <Box
        data-testid="arena-create-pot-chip"
        className={styles.optionTile}
        sx={{ py: 1, cursor: 'default' }}
      >
        <Typography variant="caption" sx={{ fontWeight: 800, color: 'primary.main' }}>
          {t('arena.friendlyPotBadge')}
        </Typography>
      </Box>
    );
  }
  return (
    <Box data-testid="arena-create-pot-chip" className={styles.potBanner}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <EmojiEventsIcon fontSize="small" />
        <Box>
          <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', lineHeight: 1.1 }}>
            {t('arena.potWinLabel')}
          </Typography>
          <Typography variant="subtitle2" sx={{ fontWeight: 900, lineHeight: 1.15 }}>
            {t('arena.potValue', { pot: tier.pot })}
          </Typography>
        </Box>
      </Box>
      <Chip
        size="small"
        label={t('arena.xpMultiplierHint', { factor: tier.winXpFactor })}
        sx={{ fontWeight: 800, bgcolor: 'common.white' }}
      />
    </Box>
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
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      <PotBanner stakeTier={stakeTier} />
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
