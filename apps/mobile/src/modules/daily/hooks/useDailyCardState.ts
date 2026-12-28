import { useEffect, useState } from 'react';
import { toUtcDateKey } from '@fourandsquare/game-core';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { DAILY_FREEZE_SAVED_MS } from '../config/dailyConfig.js';
import { DEFAULT_DAILY_STORAGE_DATA, type DailyStorageData } from '../model/schema.js';
import { getDailyClock } from '../services/dailyClock.js';
import {
  getDailyPuzzleContextForDate,
  type DailyPuzzleContext,
} from '../services/dailyPoolLoader.js';
import { reconcileAndPersistDailyStreak } from '../services/dailyStreakFreeze.js';

export function useDailyCardState() {
  const [dailyData, setDailyData] = useState<DailyStorageData>(DEFAULT_DAILY_STORAGE_DATA);
  const [puzzleCtx, setPuzzleCtx] = useState<DailyPuzzleContext | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => getDailyClock().now());
  const [showSavedAnim, setShowSavedAnim] = useState(false);

  useEffect(() => {
    let active = true;
    let savedTimer: number | undefined;
    const todayKey = toUtcDateKey(getDailyClock().now());
    void reconcileAndPersistDailyStreak(todayKey).then((res) => {
      if (!active) return;
      setDailyData(res.nextData);
      if (res.freezesUsed > 0 && isFeatureEnabled('dailyPlus')) {
        setShowSavedAnim(true);
        savedTimer = window.setTimeout(() => setShowSavedAnim(false), DAILY_FREEZE_SAVED_MS);
      }
    });
    void getDailyPuzzleContextForDate(todayKey)
      .then((ctx) => active && setPuzzleCtx(ctx))
      .catch(() => undefined);
    const timer = window.setInterval(() => setNowMs(getDailyClock().now()), 60_000);
    return () => {
      active = false;
      window.clearInterval(timer);
      if (savedTimer !== undefined) window.clearTimeout(savedTimer);
    };
  }, []);

  return { dailyData, puzzleCtx, nowMs, showSavedAnim };
}
