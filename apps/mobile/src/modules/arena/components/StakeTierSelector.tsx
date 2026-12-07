import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import HandshakeOutlinedIcon from '@mui/icons-material/HandshakeOutlined';
import {
  ARENA_STAKED_TIER_IDS,
  ARENA_STAKE_TIERS,
  type ArenaStakeTierId,
} from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import { StakeTierCard } from './StakeTierCard.js';
import styles from './ArenaStyles.module.scss';

const POT_BANNER_CLS: Readonly<Record<ArenaStakeTierId, string>> = {
  friendly: styles.potBannerFriendly ?? '',
  discovery: styles.potBannerDiscovery ?? '',
  classic: styles.potBannerClassic ?? '',
  elite: styles.potBannerElite ?? '',
};

function PotBanner({ stakeTier }: { readonly stakeTier: ArenaStakeTierId }): ReactNode {
  const { t } = useTranslation();
  const tier = ARENA_STAKE_TIERS[stakeTier];
  const cls = `${styles.potBanner ?? ''} ${POT_BANNER_CLS[stakeTier]}`.trim();
  const isFree = tier.pot <= 0;
  return (
    <Box data-testid="arena-create-pot-chip" data-tier={stakeTier} className={cls}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
        <span className={styles.trayIconBadge}>
          {isFree ? (
            <HandshakeOutlinedIcon fontSize="small" color="primary" />
          ) : (
            <EmojiEventsIcon fontSize="small" color="warning" />
          )}
        </span>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', lineHeight: 1.1 }}>
            {isFree ? t('arena.tierFriendly') : t('arena.potWinLabel')}
          </Typography>
          <Typography variant="subtitle2" sx={{ fontWeight: 900, lineHeight: 1.15 }} noWrap>
            {isFree ? t('arena.friendlyPotBadge') : t('arena.potValue', { pot: tier.pot })}
          </Typography>
        </Box>
      </Box>
      <Chip
        size="small"
        label={t('arena.xpMultiplierHint', { factor: tier.winXpFactor })}
        sx={{ fontWeight: 800, bgcolor: 'background.paper', color: 'text.primary', flexShrink: 0 }}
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
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      <PotBanner stakeTier={stakeTier} />
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ textAlign: 'center', fontWeight: 700 }}
      >
        {t('arena.stakeCarouselHint')}
      </Typography>
      <Box className={styles.tierCarousel} data-testid="arena-tier-carousel">
        {ARENA_STAKED_TIER_IDS.map((id) => (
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
