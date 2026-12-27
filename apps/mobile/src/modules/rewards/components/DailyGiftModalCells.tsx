import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CheckIcon from '@mui/icons-material/Check';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import { useTranslation } from 'react-i18next';
import type { DailyGiftRewardSpec } from '../config/index.js';
import type { DailyGiftClaimResult } from '../model/index.js';
import type { DailyGiftCellView } from '../services/dailyGiftService.js';
import { ChestArt } from './ChestArt.js';
import styles from './RewardsAnimations.module.scss';

const TODAY_BADGE_SX = {
  position: 'absolute',
  top: -10,
  px: 0.8,
  py: 0.15,
  borderRadius: '999px',
  bgcolor: 'var(--fas-rewards-primary-bg)',
  color: 'var(--fas-rewards-white)',
  fontSize: '0.6rem',
  fontWeight: 800,
} as const;

const DAY7_SX = {
  display: 'flex',
  alignItems: 'center',
  gap: 1.5,
  p: 1.25,
  mb: 2,
  borderRadius: '14px',
  bgcolor: 'var(--fas-rewards-gold-soft)',
  border: '1.5px solid var(--fas-rewards-gold-border)',
} as const;

function RewardIcon({ reward }: { readonly reward: DailyGiftRewardSpec }): ReactNode {
  if (reward.type === 'coins') {
    return <MonetizationOnIcon sx={{ fontSize: 28, color: 'var(--fas-rewards-gold-border)' }} />;
  }
  if (reward.type === 'bonus') {
    return <AutoAwesomeOutlinedIcon sx={{ fontSize: 26, color: 'primary.main' }} />;
  }
  return <ChestArt kind="or" size={44} />;
}

export function rewardShortLabel(
  reward: DailyGiftRewardSpec,
  t: (k: string, opts?: Record<string, unknown>) => string,
): string {
  if (reward.type === 'coins') return `${reward.amount}`;
  if (reward.type === 'bonus') {
    const name = t(`shop.items.${reward.bonusId}.title`, { defaultValue: reward.bonusId });
    return `${name} ×${reward.count}`;
  }
  return t('rewards.chests.names.or');
}

function resolveCellStyle(cell: DailyGiftCellView) {
  const isToday = cell.status === 'today';
  const isClaimed = cell.status === 'claimed';
  const borderColor = isToday
    ? 'var(--fas-rewards-primary-bg)'
    : isClaimed
      ? 'var(--fas-rewards-success-border)'
      : 'divider';
  return {
    position: 'relative',
    p: 1,
    pt: 1.5,
    borderRadius: '14px',
    border: isToday ? '2px solid var(--fas-rewards-primary-bg)' : '1px solid',
    borderColor,
    bgcolor: isClaimed ? 'var(--fas-rewards-success-bg)' : 'background.paper',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 0.4,
  } as const;
}

export function GiftGridCell({ cell }: { readonly cell: DailyGiftCellView }): ReactNode {
  const { t } = useTranslation();
  const isClaimed = cell.status === 'claimed';
  const isToday = cell.status === 'today';
  const badgeLabel = isToday
    ? t('rewards.dailyGift.todayBadge')
    : cell.isTomorrow
      ? t('rewards.dailyGift.tomorrowBadge')
      : t('rewards.dailyGift.dayLabel', { day: cell.dayIndex });
  return (
    <Box
      data-testid={`daily-gift-cell-${cell.dayIndex}`}
      data-gift-status={cell.status}
      sx={resolveCellStyle(cell)}
    >
      {isToday ? (
        <Box className={styles.todayBadgePulse} sx={TODAY_BADGE_SX}>
          {badgeLabel}
        </Box>
      ) : (
        <Typography
          variant="caption"
          sx={{ fontSize: '0.66rem', fontWeight: 700, color: 'text.secondary' }}
        >
          {badgeLabel}
        </Typography>
      )}
      {isClaimed ? (
        <CheckIcon sx={{ fontSize: 28, color: 'var(--fas-rewards-success-main)' }} />
      ) : (
        <RewardIcon reward={cell.reward} />
      )}
      <Typography
        variant="caption"
        sx={{ fontWeight: 800, fontSize: '0.72rem', textAlign: 'center' }}
      >
        {rewardShortLabel(cell.reward, t)}
      </Typography>
    </Box>
  );
}

export function Day7ChestBanner(): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={DAY7_SX}>
      <ChestArt kind="or" size={48} />
      <Box>
        <Typography
          variant="caption"
          sx={{ fontWeight: 700, color: 'text.secondary', display: 'block' }}
        >
          {t('rewards.dailyGift.dayLabel', { day: 7 })}
        </Typography>
        <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
          {t('rewards.chests.names.or')}
        </Typography>
        <Typography
          variant="caption"
          sx={{ color: 'text.secondary', lineHeight: 1.2, display: 'block' }}
        >
          {t('rewards.dailyGift.goldChestDescription')}
        </Typography>
      </Box>
    </Box>
  );
}

export function getClaimResultToast(
  result: DailyGiftClaimResult,
  t: (k: string, opts?: Record<string, unknown>) => string,
): string {
  if (result.chestResult && !result.chestResult.earned && result.coinsAdded > 0) {
    return t('rewards.dailyGift.chestConvertedToast', { count: result.coinsAdded });
  }
  if (result.chestResult?.earned) return t('rewards.dailyGift.chestGainedToast');
  if (result.bonusAdded) {
    const name = t(`shop.items.${result.bonusAdded.bonusId}.title`, {
      defaultValue: result.bonusAdded.bonusId,
    });
    return t('rewards.dailyGift.bonusGainedToast', { name, count: result.bonusAdded.count });
  }
  return t('rewards.dailyGift.coinsGainedToast', { count: result.coinsAdded });
}
