import { useEffect, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import ReplayIcon from '@mui/icons-material/Replay';
import ShareIcon from '@mui/icons-material/Share';
import { getMsUntilNextUtcMidnight } from '@fourandsquare/game-core';
import { StarRating } from '@fourandsquare/ui';
import { useTranslation } from 'react-i18next';
import { getDailyClock } from '../services/dailyClock.js';
import { formatUtcHmsCountdown } from '../services/dailyLevelAdapter.js';
import { shareDailyChallengeResult } from '../services/dailyShareService.js';
import type { DailyOutcomeSummary } from '../services/dailyVictoryProcessor.js';
import { DailyResultStats } from './DailyResultStats.js';

export function useUtcCountdownMs(open: boolean): number {
  const [ms, setMs] = useState(() => getMsUntilNextUtcMidnight(getDailyClock().now()));
  useEffect(() => {
    if (!open) return undefined;
    setMs(getMsUntilNextUtcMidnight(getDailyClock().now()));
    const id = window.setInterval(
      () => setMs(getMsUntilNextUtcMidnight(getDailyClock().now())),
      1000,
    );
    return () => window.clearInterval(id);
  }, [open]);
  return ms;
}

export async function triggerDailyShare(
  dateKey: string,
  outcome: DailyOutcomeSummary,
  locale: 'fr' | 'en',
  onShared: () => void,
): Promise<void> {
  if (!outcome.isVictory || outcome.stars === 0) return;
  const res = await shareDailyChallengeResult({
    dateKey,
    stars: outcome.stars,
    moves: outcome.moves,
    attempts: outcome.attempts,
    locale,
  });
  if (res.shared) onShared();
}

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

export function DailyResultBody(props: {
  readonly outcome: DailyOutcomeSummary;
  readonly countdownMs: number;
  readonly solveRatePct: number | null;
  readonly copied: boolean;
  readonly onShare: () => void;
  readonly onRetry: () => void;
  readonly onBackToMap: () => void;
}): ReactNode {
  const { t } = useTranslation();
  const { outcome } = props;
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 1.5,
        textAlign: 'center',
      }}
    >
      <Typography variant="h5" sx={{ fontWeight: 800 }}>
        {outcome.isVictory ? t('daily.result.victoryTitle') : t('daily.result.defeatTitle')}
      </Typography>
      {outcome.isVictory ? (
        <StarRating earned={outcome.stars} animate />
      ) : (
        <Typography variant="body2" color="text.secondary">
          {t('daily.result.defeatBody')}
        </Typography>
      )}
      <DailyResultStats outcome={outcome} solveRatePct={props.solveRatePct} />
      <Typography variant="caption" color="text.secondary" data-testid="daily-utc-countdown">
        {t('daily.result.nextIn', { countdown: formatUtcHmsCountdown(props.countdownMs) })}
      </Typography>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, width: '100%', mt: 0.5 }}>
        <PrimaryActionButton
          isVictory={outcome.isVictory}
          copied={props.copied}
          onShare={props.onShare}
          onRetry={props.onRetry}
        />
        <Button
          variant="outlined"
          onClick={props.onBackToMap}
          data-testid="daily-back-to-map-btn"
          sx={{ minHeight: 44 }}
        >
          {t('daily.result.backToMapBtn')}
        </Button>
      </Box>
    </Box>
  );
}
