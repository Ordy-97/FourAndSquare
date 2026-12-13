import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import { useTranslation } from 'react-i18next';
import type { BonusId, StarSlotEarned, StarSlotsConfig } from '@fourandsquare/game-core';
import { isFeatureEnabled } from '../../../../shared/config/index.js';
import { StarRating, StreakBadge, type EarnedStars } from '@fourandsquare/ui';
import { VictoryRewards } from './VictoryRewards.js';
import { VictoryStarSlots } from './VictoryStarSlots.js';

export interface VictoryBodyContentProps {
  readonly earnedStars: EarnedStars;
  readonly starSlotsConfig?: StarSlotsConfig;
  readonly earnedSlots?: StarSlotEarned;
  readonly newlyEarnedSlots?: StarSlotEarned;
  readonly xp?: number;
  readonly coins?: number;
  readonly stonesGained?: number;
  readonly bonusesOffered?: readonly { readonly id: BonusId; readonly count: number }[];
  readonly streak: number;
}

export function VictoryBodyContent({
  earnedStars,
  starSlotsConfig,
  earnedSlots,
  newlyEarnedSlots,
  xp,
  coins,
  stonesGained,
  bonusesOffered,
  streak,
}: VictoryBodyContentProps): ReactNode {
  const { t } = useTranslation();
  const showSlotStars = Boolean(isFeatureEnabled('motifs') && starSlotsConfig && earnedSlots);
  return (
    <>
      <Box
        data-testid="result-stars-row"
        sx={{ display: 'flex', justifyContent: 'center', mb: 1.5 }}
      >
        {showSlotStars && starSlotsConfig && earnedSlots ? (
          <VictoryStarSlots
            starSlots={starSlotsConfig}
            earnedSlots={earnedSlots}
            newlyEarnedSlots={newlyEarnedSlots}
          />
        ) : (
          <StarRating earned={earnedStars} animate />
        )}
      </Box>
      <VictoryRewards
        xp={xp}
        coins={coins}
        stonesGained={stonesGained}
        bonusesOffered={bonusesOffered}
      />
      {streak > 0 ? (
        <Box
          data-testid="result-streak-chip"
          sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}
        >
          <StreakBadge count={streak} label={t('adventure.result.winsUnit', { count: streak })} />
        </Box>
      ) : null}
    </>
  );
}
