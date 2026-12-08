import { useEffect, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import { getMsUntilNextUtcMidnight, toUtcDateKey } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useEconomy } from '../../economy/index.js';
import { DEFAULT_DAILY_STORAGE_DATA, type DailyStorageData } from '../model/schema.js';
import { getDailyClock } from '../services/dailyClock.js';
import { getEffectiveStreak, isDailyUnlocked } from '../services/dailyStreakService.js';
import { getDailyStorage } from '../storage/dailyStorage.js';
import styles from './DailyChallengeMapCard.module.scss';
import { CardStatusFooter, formatUtcCountdown, MiniGrid3x3 } from './DailyChallengeMapCardParts.js';

const CARD_CONTAINER_SX = {
  position: 'fixed' as const,
  top: 'calc(var(--safe-area-top, env(safe-area-inset-top, 0px)) + 236px)',
  right: { xs: 10, sm: 'calc(50% - 220px + 10px)' },
  zIndex: 990,
};

function useDailyCardState() {
  const [dailyData, setDailyData] = useState<DailyStorageData>(DEFAULT_DAILY_STORAGE_DATA);
  const [nowMs, setNowMs] = useState<number>(() => getDailyClock().now());

  useEffect(() => {
    let active = true;
    void getDailyStorage()
      .load()
      .then((d) => {
        if (active) setDailyData(d);
      });
    const timer = window.setInterval(() => setNowMs(getDailyClock().now()), 60_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  return { dailyData, nowMs };
}

function buildCardMeta(
  unlocked: boolean,
  dailyData: DailyStorageData,
  nowMs: number,
  t: (k: string, p?: Record<string, string | number>) => string,
) {
  const dateKey = toUtcDateKey(nowMs);
  const stars = (dailyData.history[dateKey]?.stars ?? 0) as 0 | 1 | 2 | 3;
  const countdown = formatUtcCountdown(getMsUntilNextUtcMidnight(nowMs), t);
  const streak = getEffectiveStreak(dailyData, dateKey);
  const state = !unlocked ? 'locked' : stars > 0 ? 'solved' : 'new';
  const animClass = !unlocked ? styles.locked : stars === 0 ? styles.pop : styles.floating;
  const ariaLabel = !unlocked
    ? t('daily.card.ariaLocked')
    : stars > 0
      ? t('daily.card.ariaSolved', { stars, countdown })
      : t('daily.card.ariaNew');
  return { stars, countdown, streak, state, animClass, ariaLabel };
}

export interface DailyChallengeMapCardProps {
  readonly hidden?: boolean;
}

export function DailyChallengeMapCard({ hidden = false }: DailyChallengeMapCardProps): ReactNode {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { completedLevels } = useEconomy();
  const { dailyData, nowMs } = useDailyCardState();

  if (hidden) return null;

  const unlocked = isDailyUnlocked(completedLevels);
  const meta = buildCardMeta(unlocked, dailyData, nowMs, t);

  return (
    <Box sx={CARD_CONTAINER_SX}>
      <ButtonBase
        onClick={() => {
          if (unlocked) void navigate('/daily');
        }}
        disabled={!unlocked}
        aria-label={meta.ariaLabel}
        data-testid="daily-challenge-map-card"
        data-state={meta.state}
        data-streak={meta.streak}
        className={styles.cardButton}
      >
        <Box component="span" className={`${styles.cardFace} ${meta.animClass}`}>
          <MiniGrid3x3 />
          <Typography
            variant="caption"
            sx={{ fontWeight: 800, fontSize: '0.68rem', lineHeight: 1.1, color: 'text.primary' }}
          >
            {t('daily.card.label')}
          </Typography>
          <CardStatusFooter unlocked={unlocked} stars={meta.stars} countdown={meta.countdown} />
        </Box>
      </ButtonBase>
    </Box>
  );
}
