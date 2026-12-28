import { useEffect, useState } from 'react';
import { getMsUntilNextUtcMidnight } from '@fourandsquare/game-core';
import { getDailyClock } from '../services/dailyClock.js';
import { shareDailyChallengeResult } from '../services/dailyShareService.js';
import type { DailyOutcomeSummary } from '../services/dailyVictoryProcessor.js';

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
    hintUsed: outcome.hintUsed,
    locale,
  });
  if (res.shared) onShared();
}
