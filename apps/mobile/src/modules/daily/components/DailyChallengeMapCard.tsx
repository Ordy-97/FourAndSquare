import { useEffect, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import { getMsUntilNextUtcMidnight, toUtcDateKey } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { useEconomy } from '../../economy/index.js';
import { DAILY_FREEZE_SAVED_MS } from '../config/dailyConfig.js';
import { DEFAULT_DAILY_STORAGE_DATA, type DailyStorageData } from '../model/schema.js';
import { getDailyClock } from '../services/dailyClock.js';
import { reconcileAndPersistDailyStreak } from '../services/dailyStreakFreeze.js';
import { getEffectiveStreak, isDailyUnlocked } from '../services/dailyStreakService.js';
import { DailyCardFlameRow, StreakSavedBubble } from './DailyCardFlameHeader.js';
import styles from './DailyChallengeMapCard.module.scss';
import { CardStatusFooter, formatUtcCountdown, MiniGrid3x3 } from './DailyChallengeMapCardParts.js';

const CARD_CONTAINER_SX = {
  position: 'fixed' as const,
  top: 'calc(var(--safe-area-top, env(safe-area-inset-top, 0px)) + 72px)',
  left: { xs: 12, sm: 'calc(50% - 220px + 12px)' },
  zIndex: 990,
};

function useDailyCardState() {
  const [dailyData, setDailyData] = useState<DailyStorageData>(DEFAULT_DAILY_STORAGE_DATA);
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
    const timer = window.setInterval(() => setNowMs(getDailyClock().now()), 60_000);
    return () => {
      active = false;
      window.clearInterval(timer);
      if (savedTimer !== undefined) window.clearTimeout(savedTimer);
    };
  }, []);

  return { dailyData, nowMs, showSavedAnim };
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
  const dailyPlus = isFeatureEnabled('dailyPlus');
  const streak = getEffectiveStreak(dailyData, dateKey, dailyPlus);
  const state = !unlocked ? 'locked' : stars > 0 ? 'solved' : 'new';
  const animClass = !unlocked ? styles.locked : stars === 0 ? styles.pop : styles.floating;
  const ariaLabel = !unlocked
    ? t('daily.card.ariaLocked')
    : stars > 0
      ? t('daily.card.ariaSolved', { stars, countdown })
      : t('daily.card.ariaNew');
  return {
    stars,
    countdown,
    streak,
    freezes: dailyData.freezes,
    dailyPlus,
    state,
    animClass,
    ariaLabel,
  };
}

export interface DailyChallengeMapCardProps {
  readonly hidden?: boolean;
}

function DailyCardFace(p: {
  readonly unlocked: boolean;
  readonly meta: ReturnType<typeof buildCardMeta>;
  readonly showSavedAnim: boolean;
  readonly label: string;
}): ReactNode {
  const { unlocked, meta, showSavedAnim, label } = p;
  return (
    <Box
      component="span"
      className={`${styles.cardFace} ${!unlocked ? styles.locked : ''}`}
      data-state={meta.state}
    >
      <Box component="span" className={styles.iconBadge}>
        <MiniGrid3x3 />
      </Box>
      <Box component="span" className={styles.cardBody}>
        <Box component="span" className={styles.titleRow}>
          <Typography
            component="span"
            variant="caption"
            sx={{ fontWeight: 800, fontSize: '0.76rem', lineHeight: 1.15, color: 'text.primary' }}
          >
            {label}
          </Typography>
          {unlocked && meta.dailyPlus ? (
            <DailyCardFlameRow
              lit={meta.stars > 0}
              streak={meta.streak}
              freezes={meta.freezes}
              showMelt={showSavedAnim}
            />
          ) : null}
        </Box>
        <CardStatusFooter unlocked={unlocked} stars={meta.stars} countdown={meta.countdown} />
      </Box>
    </Box>
  );
}

export function DailyChallengeMapCard({ hidden = false }: DailyChallengeMapCardProps): ReactNode {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { completedLevels } = useEconomy();
  const { dailyData, nowMs, showSavedAnim } = useDailyCardState();
  if (hidden) return null;

  const unlocked = isDailyUnlocked(completedLevels);
  const meta = buildCardMeta(unlocked, dailyData, nowMs, t);

  return (
    <Box sx={CARD_CONTAINER_SX}>
      <StreakSavedBubble visible={unlocked && meta.dailyPlus && showSavedAnim} />
      <ButtonBase
        onClick={() => unlocked && void navigate('/daily')}
        disabled={!unlocked}
        aria-label={meta.ariaLabel}
        data-testid="daily-challenge-map-card"
        data-state={meta.state}
        data-streak={meta.streak}
        data-freezes={meta.freezes}
        className={styles.cardButton}
      >
        <DailyCardFace
          unlocked={unlocked}
          meta={meta}
          showSavedAnim={showSavedAnim}
          label={t('daily.card.label')}
        />
      </ButtonBase>
    </Box>
  );
}
