import { useEffect, useState } from 'react';
import { getMsUntilNextUtcMidnight, toUtcDateKey } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { useEconomy } from '../../economy/index.js';
import { DEFAULT_DAILY_STORAGE_DATA, type DailyStorageData } from '../model/schema.js';
import { getDailyClock } from '../services/dailyClock.js';
import { isDailyUnlocked } from '../services/dailyStreakService.js';
import {
  buildDailyStreakViewModel,
  type DailyStreakViewModel,
} from '../services/dailyStreakViewModel.js';
import { getDailyStorage, subscribeDailyStorage } from '../storage/dailyStorage.js';
import { formatUtcCountdown } from '../components/DailyChallengeMapCardParts.js';

export interface DailyStreakHeaderState {
  readonly unlocked: boolean;
  readonly countdown: string;
  readonly vm: DailyStreakViewModel;
}

export function useDailyStreakHeader(pathname: string): DailyStreakHeaderState {
  const { t } = useTranslation();
  const { completedLevels } = useEconomy();
  const [dailyData, setDailyData] = useState<DailyStorageData>(DEFAULT_DAILY_STORAGE_DATA);
  const [nowMs, setNowMs] = useState<number>(() => getDailyClock().now());

  useEffect(() => {
    let active = true;
    const sync = () => {
      void getDailyStorage()
        .load()
        .then((loaded) => {
          if (active) setDailyData(loaded);
        });
    };
    sync();
    const unsubscribe = subscribeDailyStorage((next) => {
      if (active) setDailyData(next);
    });
    const timer = window.setInterval(() => setNowMs(getDailyClock().now()), 60_000);
    return () => {
      active = false;
      unsubscribe();
      window.clearInterval(timer);
    };
  }, [pathname]);

  const todayKey = toUtcDateKey(nowMs);
  const vm = buildDailyStreakViewModel(dailyData, todayKey, isFeatureEnabled('dailyPlus'));
  const countdown = formatUtcCountdown(getMsUntilNextUtcMidnight(nowMs), t);

  return {
    unlocked: isDailyUnlocked(completedLevels),
    countdown,
    vm,
  };
}
