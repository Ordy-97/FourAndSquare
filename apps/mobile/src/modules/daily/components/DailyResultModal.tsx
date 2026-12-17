import { useState, type ReactNode } from 'react';
import { GameModal } from '@fourandsquare/ui';
import { useTranslation } from 'react-i18next';
import type { DailyLeaderboardResult } from '../services/dailyCommunityService.js';
import type { DailyOutcomeSummary } from '../services/dailyVictoryProcessor.js';
import { DailyResultBody, triggerDailyShare, useUtcCountdownMs } from './DailyResultModalParts.js';

export interface DailyResultModalProps {
  readonly open: boolean;
  readonly dateKey: string;
  readonly outcome: DailyOutcomeSummary | null;
  readonly solveRatePct: number | null;
  readonly leaderboard?: DailyLeaderboardResult | null;
  readonly onRetry: () => void;
  readonly onBackToMap: () => void;
}

export function DailyResultModal(props: DailyResultModalProps): ReactNode {
  const { open, dateKey, outcome, solveRatePct, leaderboard, onRetry, onBackToMap } = props;
  const { i18n } = useTranslation();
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
      <DailyResultBody
        outcome={outcome}
        countdownMs={countdownMs}
        solveRatePct={solveRatePct}
        leaderboard={leaderboard}
        copied={copied}
        onShare={() => void triggerDailyShare(dateKey, outcome, locale, markCopied)}
        onRetry={onRetry}
        onBackToMap={onBackToMap}
      />
    </GameModal>
  );
}
