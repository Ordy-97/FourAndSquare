import type { ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import CardGiftcardIcon from '@mui/icons-material/CardGiftcard';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import AcUnitIcon from '@mui/icons-material/AcUnit';
import { StreakBadge } from '@fourandsquare/ui';
import { useTranslation } from 'react-i18next';
import { CornerstoneIcon } from '../../sanctuary/index.js';
import {
  formatDailyDuration,
  type DailyLeaderboardResult,
} from '../services/dailyCommunityService.js';
import type { DailyOutcomeSummary } from '../services/dailyVictoryProcessor.js';
import { DailyResultLeaderboardCard } from './DailyResultLeaderboardCard.js';

export interface DailyResultStatsProps {
  readonly outcome: DailyOutcomeSummary;
  readonly solveRatePct: number | null;
  readonly leaderboard?: DailyLeaderboardResult | null;
}

function ExtraDailyChips({ outcome }: { readonly outcome: DailyOutcomeSummary }): ReactNode {
  const { t } = useTranslation();
  return (
    <>
      {outcome.stonesEarned > 0 && (
        <Chip
          icon={<CornerstoneIcon size={16} />}
          color="warning"
          variant="outlined"
          data-testid="daily-stones-earned"
          label={t('sanctuary.stonesBadge', { count: outcome.stonesEarned })}
          sx={{ fontWeight: 800, borderColor: 'festive.mango.main' }}
        />
      )}
      {outcome.freezeEarned && (
        <Chip
          icon={<AcUnitIcon />}
          color="info"
          variant="outlined"
          data-testid="daily-freeze-earned"
          label={t('daily.result.freezeEarned')}
          sx={{ fontWeight: 800 }}
        />
      )}
    </>
  );
}

function VictoryRewardBadges({ outcome }: { readonly outcome: DailyOutcomeSummary }): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 1, mt: 0.5 }}>
      <StreakBadge
        count={outcome.streak}
        label={t('daily.result.streakUnit', { count: outcome.streak })}
      />
      {outcome.coinsEarned > 0 && (
        <Chip
          icon={<MonetizationOnIcon />}
          color="warning"
          variant="outlined"
          data-testid="daily-coins-earned"
          label={t('daily.result.rewardCoins', { coins: outcome.coinsEarned })}
          sx={{ fontWeight: 800 }}
        />
      )}
      <ExtraDailyChips outcome={outcome} />
    </Box>
  );
}

function DailyChestAlert({ outcome }: { readonly outcome: DailyOutcomeSummary }): ReactNode {
  const { t } = useTranslation();
  if (!outcome.streakChest) return null;
  return (
    <Alert
      icon={<CardGiftcardIcon />}
      severity="success"
      data-testid="daily-streak-chest"
      sx={{ textAlign: 'left', borderRadius: '12px' }}
    >
      {t('daily.result.chestBanner', {
        days: outcome.streakChest.milestoneDays,
        coins: outcome.streakChest.coins,
        bonusCount: outcome.streakChest.bonusCount,
        bonus: t(`shop.items.${outcome.streakChest.bonusId}.title`),
      })}
    </Alert>
  );
}

function AttemptsAndTimeLine({ outcome }: { readonly outcome: DailyOutcomeSummary }): ReactNode {
  const { t } = useTranslation();
  return (
    <Typography variant="body2" color="text.secondary" data-testid="daily-attempts-summary">
      {t('daily.result.attemptsCount', { count: outcome.attempts })}
      {outcome.totalTimeMs > 0
        ? ` · ${t('daily.result.totalTime', { time: formatDailyDuration(outcome.totalTimeMs) })}`
        : ''}
    </Typography>
  );
}

export function DailyResultStats({
  outcome,
  solveRatePct,
  leaderboard = null,
}: DailyResultStatsProps): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, width: '100%' }}>
      {outcome.isVictory && outcome.stars === 3 && (
        <Chip
          icon={<EmojiEventsIcon />}
          label={t('daily.result.optimalBadge')}
          color="success"
          size="small"
          data-testid="daily-optimal-badge"
          sx={{ alignSelf: 'center', fontWeight: 800 }}
        />
      )}
      <Typography variant="body2" color="text.secondary" data-testid="daily-moves-summary">
        {t('daily.result.movesUsed', { moves: outcome.moves, optimum: outcome.optimum })}
      </Typography>
      <AttemptsAndTimeLine outcome={outcome} />
      {outcome.isVictory && <VictoryRewardBadges outcome={outcome} />}
      {outcome.isVictory && <DailyResultLeaderboardCard leaderboard={leaderboard} />}
      <DailyChestAlert outcome={outcome} />
      {outcome.isVictory && !outcome.isFirstCompletionToday && (
        <Typography variant="caption" color="text.secondary">
          {t('daily.result.alreadySolvedNote')}
        </Typography>
      )}
      {solveRatePct !== null && (
        <Typography variant="caption" color="text.secondary" data-testid="daily-community-rate">
          {t('daily.result.communityRate', { pct: solveRatePct })}
        </Typography>
      )}
    </Box>
  );
}
