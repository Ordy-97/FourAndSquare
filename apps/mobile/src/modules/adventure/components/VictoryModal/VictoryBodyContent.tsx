import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import { useTranslation } from 'react-i18next';
import type { BonusId, StarSlotEarned, StarSlotsConfig } from '@fourandsquare/game-core';
import { isFeatureEnabled } from '../../../../shared/config/index.js';
import type { VictoryRewardContext } from '../../../economy/index.js';
import { VictoryChestCard, type VictoryChestSummary } from '../../../rewards/index.js';
import { StarRating, StreakBadge, type EarnedStars } from '@fourandsquare/ui';
import { VictoryRewards } from './VictoryRewards.js';
import { VictorySanctuaryCard, type VictorySanctuarySummary } from './VictorySanctuaryCard.js';
import { VictoryStarSlots } from './VictoryStarSlots.js';

export interface VictoryBodyContentProps {
  readonly earnedStars: EarnedStars;
  readonly starSlotsConfig?: StarSlotsConfig;
  readonly earnedSlots?: StarSlotEarned;
  readonly newlyEarnedSlots?: StarSlotEarned;
  readonly xp?: number;
  readonly coins?: number;
  readonly baseCoins?: number;
  readonly stonesGained?: number;
  readonly sanctuarySummary?: VictorySanctuarySummary;
  readonly bonusesOffered?: readonly { readonly id: BonusId; readonly count: number }[];
  readonly chestSummary?: VictoryChestSummary | null;
  readonly onOpenRewards?: () => void;
  readonly disableCoinsCountUp?: boolean;
  readonly levelId?: string;
  readonly resultId?: string;
  readonly victoryRewardContext?: VictoryRewardContext;
  readonly isRewardSequenceReady?: boolean;
  readonly streak: number;
}

export function VictoryBodyContent(props: VictoryBodyContentProps): ReactNode {
  const { earnedStars, starSlotsConfig, earnedSlots, newlyEarnedSlots, streak } = props;
  const { t } = useTranslation();
  const showSlotStars = Boolean(isFeatureEnabled('motifs') && starSlotsConfig && earnedSlots);
  return (
    <>
      <Box data-testid="result-stars-row" sx={{ display: 'flex', justifyContent: 'center', mb: 1 }}>
        {showSlotStars && starSlotsConfig && earnedSlots ? (
          <VictoryStarSlots
            starSlots={starSlotsConfig}
            earnedSlots={earnedSlots}
            newlyEarnedSlots={newlyEarnedSlots}
            revealedCount={earnedStars}
          />
        ) : (
          <StarRating earned={earnedStars} animate />
        )}
      </Box>
      <VictoryRewards
        xp={props.xp}
        coins={props.coins}
        baseCoins={props.baseCoins}
        stonesGained={props.stonesGained}
        bonusesOffered={props.bonusesOffered}
        disableCoinsCountUp={props.disableCoinsCountUp}
        levelId={props.levelId}
        resultId={props.resultId}
        victoryRewardContext={props.victoryRewardContext}
        isRewardSequenceReady={props.isRewardSequenceReady}
      />
      <VictoryChestCard summary={props.chestSummary} onOpenRewards={props.onOpenRewards} />
      <VictorySanctuaryCard summary={props.sanctuarySummary} />
      {streak > 0 && (
        <Box
          data-testid="result-streak-chip"
          sx={{ display: 'flex', justifyContent: 'center', mb: 1 }}
        >
          <StreakBadge count={streak} label={t('adventure.result.winsUnit', { count: streak })} />
        </Box>
      )}
    </>
  );
}
