import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import type { ChestKind } from '../config/index.js';
import {
  canClaimDailyGift,
  formatDurationShort,
  getOpeningChest,
  getReadyChests,
} from '../services/index.js';
import { getRewardsClock } from '../storage/index.js';
import { useRewardsStore } from '../store/index.js';
import { ChestArt } from './ChestArt.js';
import styles from './RewardsAnimations.module.scss';

const BASE_BTN_SX = {
  width: 56,
  minHeight: 70,
  borderRadius: '16px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 0.3,
  position: 'relative',
  p: 0.5,
  boxShadow: 'var(--fas-rewards-card-shadow)',
} as const;

const BADGE_SX = {
  position: 'absolute',
  top: -5,
  right: -5,
  minWidth: 20,
  height: 20,
  px: 0.5,
  borderRadius: '999px',
  bgcolor: 'var(--fas-rewards-badge-red)',
  color: 'var(--fas-rewards-badge-text)',
  fontSize: '0.68rem',
  fontWeight: 800,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 2,
} as const;

interface SidebarViewState {
  readonly state: 'ready' | 'waiting' | 'empty';
  readonly collectCount: number;
  readonly label: string;
  readonly aria: string;
  readonly chestKind: ChestKind;
}

function resolveSidebarState(
  chests: ReturnType<typeof useRewardsStore.getState>['chests'],
  dailyGift: ReturnType<typeof useRewardsStore.getState>['dailyGift'],
  t: (k: string, o?: Record<string, unknown>) => string,
): SidebarViewState {
  const nowMs = getRewardsClock().now();
  const ready = getReadyChests(chests, nowMs);
  const collectCount = ready.length + (canClaimDailyGift(dailyGift, nowMs) ? 1 : 0);
  if (collectCount > 0) {
    return {
      state: 'ready',
      collectCount,
      label: t('rewards.sidebar.readyLabel'),
      aria: t('rewards.sidebar.ariaReady', { count: collectCount }),
      chestKind: ready[0]?.kind ?? 'bois',
    };
  }
  const opening = getOpeningChest(chests, nowMs);
  if (opening) {
    const label = formatDurationShort(opening.remainingMs);
    return {
      state: 'waiting',
      collectCount: 0,
      label,
      aria: t('rewards.sidebar.ariaWaiting', { time: label }),
      chestKind: opening.chest.kind,
    };
  }
  return {
    state: 'empty',
    collectCount: 0,
    label: t('rewards.sidebar.emptyLabel'),
    aria: t('rewards.sidebar.ariaEmpty'),
    chestKind: 'argent',
  };
}

function buildButtonSx(isReady: boolean) {
  return {
    ...BASE_BTN_SX,
    bgcolor: isReady ? 'var(--fas-rewards-gold-soft)' : 'background.paper',
    border: isReady ? '2px solid var(--fas-rewards-gold-border)' : '1.5px solid',
    borderColor: isReady ? 'var(--fas-rewards-gold-border)' : 'divider',
  };
}

function ReadyEffects(): ReactNode {
  return (
    <>
      <Box className={styles.rewardsItemReadyRing} aria-hidden="true" />
      <Box className={styles.rewardsItemReadyShine} aria-hidden="true" />
    </>
  );
}

export function MapRewardsSidebarItem(): ReactNode {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const chests = useRewardsStore((s) => s.chests);
  const dailyGift = useRewardsStore((s) => s.dailyGift);
  if (!isFeatureEnabled('rewards')) return null;

  const view = resolveSidebarState(chests, dailyGift, t);
  const isReady = view.state === 'ready';
  const labelColor = isReady ? 'var(--fas-rewards-gold-text)' : 'text.primary';
  return (
    <Box sx={{ position: 'relative', display: 'inline-flex', mb: 0.75 }}>
      {isReady ? (
        <Box data-testid="map-rewards-badge" sx={BADGE_SX}>
          {view.collectCount}
        </Box>
      ) : null}
      <ButtonBase
        data-testid="map-rewards-button"
        data-rewards-state={view.state}
        aria-label={view.aria}
        onClick={(e) => {
          e.stopPropagation();
          void navigate('/rewards');
        }}
        className={isReady ? styles.rewardsItemReady : undefined}
        sx={buildButtonSx(isReady)}
      >
        {isReady ? <ReadyEffects /> : null}
        <Box
          className={isReady ? styles.chestBounce : undefined}
          sx={{ filter: view.state === 'empty' ? 'grayscale(1) opacity(0.65)' : undefined }}
        >
          <ChestArt kind={view.chestKind} size={32} />
        </Box>
        <Typography
          variant="caption"
          sx={{ fontWeight: 800, fontSize: '0.62rem', lineHeight: 1.05, color: labelColor }}
          noWrap
        >
          {view.label}
        </Typography>
      </ButtonBase>
    </Box>
  );
}
