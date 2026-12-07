import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import {
  ARENA_STAKE_TIERS,
  canAffordArenaTier,
  type ArenaStakeTierId,
} from '@fourandsquare/game-core';
import { TierAmountsRow, TierCardHeader, TierConditionNote } from './StakeTierCardParts.js';
import styles from './ArenaStyles.module.scss';

const TIER_META: Readonly<
  Record<ArenaStakeTierId, { readonly labelKey: string; readonly cls: string }>
> = {
  friendly: { labelKey: 'arena.tierFriendly', cls: styles.tierFriendly ?? '' },
  discovery: { labelKey: 'arena.tierDiscovery', cls: styles.tierDiscovery ?? '' },
  classic: { labelKey: 'arena.tierClassic', cls: styles.tierClassic ?? '' },
  elite: { labelKey: 'arena.tierElite', cls: styles.tierElite ?? '' },
};

export function StakeTierCard(p: {
  readonly tierId: ArenaStakeTierId;
  readonly selected: boolean;
  readonly coins: number;
  readonly xp: number;
  readonly onSelect: (id: ArenaStakeTierId) => void;
}): ReactNode {
  const tier = ARENA_STAKE_TIERS[p.tierId];
  const afford = canAffordArenaTier(p.tierId, p.coins, p.xp);
  const cls = [
    styles.tierCard,
    styles.tierCarouselCard,
    TIER_META[p.tierId].cls,
    p.selected ? styles.tierCardSelected : '',
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <Box
      component="button"
      type="button"
      onClick={() => p.onSelect(p.tierId)}
      data-testid={`arena-tier-${p.tierId}`}
      aria-pressed={p.selected}
      className={cls}
      sx={{ opacity: afford.allowed ? 1 : 0.76, overflow: 'hidden', gap: 1 }}
    >
      <TierCardHeader
        tierId={p.tierId}
        titleKey={TIER_META[p.tierId].labelKey}
        locked={!afford.allowed}
      />
      <TierAmountsRow stake={tier.stake} pot={tier.pot} />
      <TierConditionNote reason={afford.reason} minXp={tier.minXp} stake={tier.stake} />
    </Box>
  );
}
