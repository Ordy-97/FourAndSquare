import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import { useTranslation } from 'react-i18next';
import {
  formatDailyDuration,
  type DailyLeaderboardResult,
} from '../services/dailyCommunityService.js';
import type { DailyOutcomeSummary } from '../services/dailyVictoryProcessor.js';
import { DailyResultLeaderboardCard } from './DailyResultLeaderboardCard.js';
import { DailyChestAlert, VictoryRewardBadges } from './DailyResultStatsParts.js';

export interface DailyResultStatsProps {
  readonly outcome: DailyOutcomeSummary;
  readonly solveRatePct: number | null;
  readonly leaderboard?: DailyLeaderboardResult | null;
}

const STAT_BOX_SX = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: 1,
  p: 1,
  borderRadius: '14px',
  background: 'var(--fas-gaming-tray-bg)',
  border: '1px solid var(--fas-gaming-tray-border)',
} as const;

const STAT_CELL_SX = {
  p: 0.75,
  borderRadius: '10px',
  bgcolor: 'background.paper',
  border: '1px solid',
  borderColor: 'divider',
  textAlign: 'center',
} as const;

function DailyMetricsTray({ outcome }: { readonly outcome: DailyOutcomeSummary }): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={STAT_BOX_SX}>
      <Box sx={STAT_CELL_SX}>
        <Typography
          variant="caption"
          fontWeight={700}
          color="text.secondary"
          data-testid="daily-moves-summary"
        >
          {t('daily.result.movesUsed', { moves: outcome.moves, optimum: outcome.optimum })}
        </Typography>
      </Box>
      <Box sx={STAT_CELL_SX}>
        <Typography
          variant="caption"
          fontWeight={700}
          color="text.secondary"
          data-testid="daily-attempts-summary"
        >
          {t('daily.result.attemptsCount', { count: outcome.attempts })}
          {outcome.totalTimeMs > 0
            ? ` · ${t('daily.result.totalTime', { time: formatDailyDuration(outcome.totalTimeMs) })}`
            : ''}
        </Typography>
      </Box>
    </Box>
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
      <DailyMetricsTray outcome={outcome} />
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
