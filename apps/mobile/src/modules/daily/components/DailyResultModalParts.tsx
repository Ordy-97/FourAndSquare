import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import ReplayIcon from '@mui/icons-material/Replay';
import ShareIcon from '@mui/icons-material/Share';
import { StarRating } from '@fourandsquare/ui';
import { useTranslation } from 'react-i18next';
import { formatDailyFamiliesLabel, getDailyFamilyIcon } from '../config/dailyFamilyUi.js';
import { formatUtcHmsCountdown } from '../services/dailyLevelAdapter.js';
import type { DailyLeaderboardResult } from '../services/dailyCommunityService.js';
import type { DailyOutcomeSummary } from '../services/dailyVictoryProcessor.js';
import { DailyResultStats } from './DailyResultStats.js';
export { triggerDailyShare, useUtcCountdownMs } from './dailyResultHooks.js';

function PrimaryActionButton({
  isVictory,
  copied,
  onShare,
  onRetry,
}: {
  readonly isVictory: boolean;
  readonly copied: boolean;
  readonly onShare: () => void;
  readonly onRetry: () => void;
}): ReactNode {
  const { t } = useTranslation();
  if (isVictory) {
    return (
      <Button
        variant="contained"
        color="primary"
        startIcon={<ShareIcon />}
        onClick={onShare}
        data-testid="daily-share-btn"
        sx={{ minHeight: 44 }}
      >
        {copied ? t('daily.result.shareCopied') : t('daily.result.shareBtn')}
      </Button>
    );
  }
  return (
    <Button
      variant="contained"
      color="primary"
      startIcon={<ReplayIcon />}
      onClick={onRetry}
      data-testid="daily-retry-btn"
      sx={{ minHeight: 44 }}
    >
      {t('daily.result.retryBtn')}
    </Button>
  );
}

const BODY_SX = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 1.5,
  textAlign: 'center',
} as const;
const ACTIONS_SX = {
  display: 'flex',
  flexDirection: 'column',
  gap: 1,
  width: '100%',
  mt: 0.5,
} as const;

export interface DailyResultBodyProps {
  readonly outcome: DailyOutcomeSummary;
  readonly countdownMs: number;
  readonly solveRatePct: number | null;
  readonly leaderboard?: DailyLeaderboardResult | null;
  readonly copied: boolean;
  readonly onShare: () => void;
  readonly onRetry: () => void;
  readonly onBackToMap: () => void;
}

function DailyResultActions(p: DailyResultBodyProps): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={ACTIONS_SX}>
      <PrimaryActionButton
        isVictory={p.outcome.isVictory}
        copied={p.copied}
        onShare={p.onShare}
        onRetry={p.onRetry}
      />
      <Button
        variant="outlined"
        onClick={p.onBackToMap}
        data-testid="daily-back-to-map-btn"
        sx={{ minHeight: 44 }}
      >
        {t('daily.result.backToMapBtn')}
      </Button>
    </Box>
  );
}

function ResultFamilyChip({ outcome }: { readonly outcome: DailyOutcomeSummary }): ReactNode {
  const { t } = useTranslation();
  if (!outcome.families?.length) return null;
  const Icon = getDailyFamilyIcon(outcome.families[0] ?? 'classicTight');
  return (
    <Chip
      size="small"
      variant="outlined"
      icon={<Icon />}
      data-testid="daily-result-family-chip"
      label={formatDailyFamiliesLabel(outcome.families, t)}
      sx={{ fontWeight: 700 }}
    />
  );
}

export function DailyResultBody(props: DailyResultBodyProps): ReactNode {
  const { t } = useTranslation();
  const { outcome } = props;
  return (
    <Box sx={BODY_SX}>
      <Typography variant="h5" sx={{ fontWeight: 800 }}>
        {outcome.isVictory ? t('daily.result.victoryTitle') : t('daily.result.defeatTitle')}
      </Typography>
      <ResultFamilyChip outcome={outcome} />
      {outcome.isVictory ? (
        <StarRating earned={outcome.stars} animate />
      ) : (
        <Typography variant="body2" color="text.secondary">
          {t('daily.result.defeatBody')}
        </Typography>
      )}
      {outcome.isVictory && outcome.hintUsed && (
        <Typography
          variant="caption"
          color="warning.main"
          data-testid="daily-result-hint-note"
          sx={{ fontWeight: 700 }}
        >
          {t('daily.result.hintUsedNote')}
        </Typography>
      )}
      <DailyResultStats
        outcome={outcome}
        solveRatePct={props.solveRatePct}
        leaderboard={props.leaderboard}
      />
      <Typography variant="caption" color="text.secondary" data-testid="daily-utc-countdown">
        {t('daily.result.nextIn', { countdown: formatUtcHmsCountdown(props.countdownMs) })}
      </Typography>
      <DailyResultActions {...props} />
    </Box>
  );
}
