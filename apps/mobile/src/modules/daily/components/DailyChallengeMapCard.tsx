import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import { getMsUntilNextUtcMidnight, toUtcDateKey } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { useEconomy } from '../../economy/index.js';
import { useDailyCardState } from '../hooks/useDailyCardState.js';
import type { DailyStorageData } from '../model/schema.js';
import type { DailyPuzzleContext } from '../services/dailyPoolLoader.js';
import { getEffectiveStreak, isDailyUnlocked } from '../services/dailyStreakService.js';
import { DailyCardFlameRow, StreakSavedBubble } from './DailyCardFlameHeader.js';
import styles from './DailyChallengeMapCard.module.scss';
import {
  CardFamilyLine,
  CardStatusFooter,
  DiscoveryPill,
  formatUtcCountdown,
  MiniGrid3x3,
} from './DailyChallengeMapCardParts.js';

const CARD_CONTAINER_SX = {
  position: 'fixed' as const,
  top: 'calc(var(--safe-area-top, env(safe-area-inset-top, 0px)) + 72px)',
  left: { xs: 12, sm: 'calc(50% - 220px + 12px)' },
  zIndex: 990,
};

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
  const ariaLabel = !unlocked
    ? t('daily.card.ariaLocked')
    : stars > 0
      ? t('daily.card.ariaSolved', { stars, countdown })
      : t('daily.card.ariaNew');
  return { stars, countdown, streak, freezes: dailyData.freezes, dailyPlus, state, ariaLabel };
}

export interface DailyChallengeMapCardProps {
  readonly hidden?: boolean;
  readonly inline?: boolean;
}

function DailyCardFace(p: {
  readonly unlocked: boolean;
  readonly meta: ReturnType<typeof buildCardMeta>;
  readonly puzzleCtx: DailyPuzzleContext | null;
  readonly showSavedAnim: boolean;
}): ReactNode {
  const isNew = p.unlocked && p.meta.stars === 0;
  return (
    <Box
      component="span"
      className={`${styles.cardFace} ${!p.unlocked ? styles.locked : ''}`}
      data-state={p.meta.state}
    >
      <Box component="span" className={styles.iconBadge}>
        {p.unlocked && p.puzzleCtx ? (
          <CardFamilyLine families={p.puzzleCtx.puzzle.families} />
        ) : (
          <MiniGrid3x3 />
        )}
        {p.unlocked && p.meta.dailyPlus ? (
          <DailyCardFlameRow
            lit={p.meta.stars > 0}
            streak={p.meta.streak}
            freezes={p.meta.freezes}
            showMelt={p.showSavedAnim}
          />
        ) : null}
      </Box>
      <Box component="span" className={`${styles.cardBody} ${isNew ? styles.cardBodyNew : ''}`}>
        <CardStatusFooter unlocked={p.unlocked} stars={p.meta.stars} countdown={p.meta.countdown} />
      </Box>
    </Box>
  );
}

function resolveCardFlags(
  unlocked: boolean,
  meta: ReturnType<typeof buildCardMeta>,
  puzzleCtx: DailyPuzzleContext | null,
  showSavedAnim: boolean,
) {
  return {
    showDiscovery: unlocked && meta.stars === 0 && Boolean(puzzleCtx?.isDiscoveryDay),
    showSaved: unlocked && meta.dailyPlus && showSavedAnim,
    family: puzzleCtx?.puzzle.family ?? '',
    tourAttr: unlocked ? 'map-daily-card' : undefined,
    containerSx: { position: 'relative' as const },
  };
}

export function DailyChallengeMapCard({
  hidden = false,
  inline = false,
}: DailyChallengeMapCardProps): ReactNode {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { completedLevels } = useEconomy();
  const { dailyData, puzzleCtx, nowMs, showSavedAnim } = useDailyCardState();
  if (hidden) return null;
  const unlocked = isDailyUnlocked(completedLevels);
  const meta = buildCardMeta(unlocked, dailyData, nowMs, t);
  const flags = resolveCardFlags(unlocked, meta, puzzleCtx, showSavedAnim);
  return (
    <Box sx={inline ? flags.containerSx : CARD_CONTAINER_SX} data-tour={flags.tourAttr}>
      {flags.showDiscovery && <DiscoveryPill />}
      <StreakSavedBubble visible={flags.showSaved} />
      <ButtonBase
        onClick={() => unlocked && void navigate('/daily')}
        disabled={!unlocked}
        aria-label={meta.ariaLabel}
        data-testid="daily-challenge-map-card"
        data-state={meta.state}
        data-streak={meta.streak}
        data-freezes={meta.freezes}
        data-family={flags.family}
        className={styles.cardButton}
      >
        <DailyCardFace
          unlocked={unlocked}
          meta={meta}
          puzzleCtx={puzzleCtx}
          showSavedAnim={showSavedAnim}
        />
      </ButtonBase>
    </Box>
  );
}
