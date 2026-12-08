import { useEffect, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import ReplayIcon from '@mui/icons-material/Replay';
import ShareIcon from '@mui/icons-material/Share';
import { getMsUntilNextUtcMidnight } from '@fourandsquare/game-core';
import { GameModal, StarRating } from '@fourandsquare/ui';
import { useTranslation } from 'react-i18next';
import { getDailyClock } from '../services/dailyClock.js';
import { formatUtcHmsCountdown } from '../services/dailyLevelAdapter.js';
import { shareDailyChallengeResult } from '../services/dailyShareService.js';
import type { DailyOutcomeSummary } from '../services/dailyVictoryProcessor.js';
import { DailyResultStats } from './DailyResultStats.js';

export interface DailyResultModalProps {
  readonly open: boolean;
  readonly dateKey: string;
  readonly outcome: DailyOutcomeSummary | null;
  readonly solveRatePct: number | null;
  readonly onRetry: () => void;
  readonly onBackToMap: () => void;
}

function useUtcCountdownMs(open: boolean): number {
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

function DailyModalActions({
  isVictory,
  copied,
  onShare,
  onRetry,
  onBackToMap,
}: {
  readonly isVictory: boolean;
  readonly copied: boolean;
  readonly onShare: () => void;
  readonly onRetry: () => void;
  readonly onBackToMap: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, width: '100%', mt: 0.5 }}>
      {isVictory ? (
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
      ) : (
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
      )}
      <Button
        variant="outlined"
        onClick={onBackToMap}
        data-testid="daily-back-to-map-btn"
        sx={{ minHeight: 44 }}
      >
        {t('daily.result.backToMapBtn')}
      </Button>
    </Box>
  );
}

async function triggerDailyShare(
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

export function DailyResultModal(props: DailyResultModalProps): ReactNode {
  const { open, dateKey, outcome, solveRatePct, onRetry, onBackToMap } = props;
  const { t, i18n } = useTranslation();
  const countdownMs = useUtcCountdownMs(open);
  const [copied, setCopied] = useState(false);

  if (!outcome) return null;
  const locale = i18n.language.startsWith('en') ? 'en' : 'fr';
  const markCopied = () => {
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2500);
  };

  return (
    <GameModal
      open={open}
      variant={outcome.isVictory ? 'victory' : 'defeat'}
      paperDataTestId="daily-result-modal"
      onClose={outcome.isVictory ? onBackToMap : onRetry}
    >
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
        <DailyResultStats outcome={outcome} solveRatePct={solveRatePct} />
        <Typography variant="caption" color="text.secondary" data-testid="daily-utc-countdown">
          {t('daily.result.nextIn', { countdown: formatUtcHmsCountdown(countdownMs) })}
        </Typography>
        <DailyModalActions
          isVictory={outcome.isVictory}
          copied={copied}
          onShare={() => void triggerDailyShare(dateKey, outcome, locale, markCopied)}
          onRetry={onRetry}
          onBackToMap={onBackToMap}
        />
      </Box>
    </GameModal>
  );
}
