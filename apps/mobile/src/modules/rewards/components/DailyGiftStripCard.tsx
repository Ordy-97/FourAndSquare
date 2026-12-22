import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import CheckIcon from '@mui/icons-material/Check';
import { useTranslation } from 'react-i18next';
import type { DailyGiftRewardSpec } from '../config/index.js';
import type { DailyGiftCellView, DailyGiftView } from '../services/index.js';
import { ChestArt } from './ChestArt.js';

export interface DailyGiftStripCardProps {
  readonly view: DailyGiftView;
  readonly onOpenClaim: () => void;
}

const CARD_SX = {
  p: 2,
  borderRadius: '18px',
  bgcolor: 'background.paper',
  border: '1px solid',
  borderColor: 'divider',
  boxShadow: 'var(--fas-rewards-card-shadow)',
} as const;

const SUMMARY_SX = {
  p: 1,
  borderRadius: '12px',
  bgcolor: 'var(--fas-rewards-success-bg)',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: 1,
} as const;

function formatRewardText(
  reward: DailyGiftRewardSpec,
  t: (k: string, opts?: Record<string, unknown>) => string,
): string {
  if (reward.type === 'coins') return `${reward.amount} ${t('rewards.victory.coinsUnit')}`;
  if (reward.type === 'bonus') {
    const bonusName = t(`shop.items.${reward.bonusId}.title`, { defaultValue: reward.bonusId });
    return `${bonusName} ×${reward.count}`;
  }
  return t('rewards.chests.names.or');
}

function DayDot({ cell }: { readonly cell: DailyGiftCellView }): ReactNode {
  const { t } = useTranslation();
  const isClaimed = cell.status === 'claimed';
  const isToday = cell.status === 'today';
  if (cell.dayIndex === 7) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.4 }}>
        <ChestArt kind="or" size={32} />
        <Typography
          variant="caption"
          sx={{ fontSize: '0.62rem', fontWeight: 700, color: 'text.secondary' }}
        >
          {t('rewards.dailyGift.dayShort', { day: 7 })}
        </Typography>
      </Box>
    );
  }
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.4 }}>
      <Box
        sx={{
          width: 28,
          height: 28,
          borderRadius: '999px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: isClaimed ? 'var(--fas-rewards-success-main)' : 'var(--fas-rewards-neutral-bg)',
          border: isToday ? '2px solid var(--fas-rewards-success-main)' : 'none',
          color: isClaimed ? 'var(--fas-rewards-white)' : 'text.secondary',
          fontSize: '0.72rem',
          fontWeight: 800,
        }}
      >
        {isClaimed ? <CheckIcon sx={{ fontSize: 16 }} /> : cell.dayIndex}
      </Box>
      <Typography
        variant="caption"
        sx={{
          fontSize: '0.62rem',
          fontWeight: isToday ? 800 : 600,
          color: isToday ? 'var(--fas-rewards-success-text)' : 'text.secondary',
        }}
      >
        {isToday
          ? t('rewards.dailyGift.todayShort')
          : t('rewards.dailyGift.dayShort', { day: cell.dayIndex })}
      </Typography>
    </Box>
  );
}

export function DailyGiftStripCard({ view, onOpenClaim }: DailyGiftStripCardProps): ReactNode {
  const { t } = useTranslation();
  const todayText = formatRewardText(view.todayReward, t);
  const tomorrowText = formatRewardText(view.tomorrowReward, t);
  return (
    <Box data-testid="rewards-daily-gift-card" sx={CARD_SX}>
      <Box
        sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', mb: 1.5 }}
      >
        <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
          {t('rewards.dailyGift.title')}
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
          {t('rewards.dailyGift.dayLabel', { day: view.dayIndex })} / 7
        </Typography>
      </Box>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 0.5,
          mb: 1.5,
        }}
      >
        {view.cells.map((cell) => (
          <DayDot key={cell.dayIndex} cell={cell} />
        ))}
      </Box>
      {view.canClaim ? (
        <Button
          fullWidth
          variant="contained"
          data-testid="rewards-daily-gift-claim-btn"
          onClick={onOpenClaim}
          sx={{ minHeight: 44, borderRadius: '999px', fontWeight: 800 }}
        >
          {t('rewards.dailyGift.claimAction')} · {todayText}
        </Button>
      ) : (
        <Box sx={SUMMARY_SX}>
          <Typography
            variant="caption"
            sx={{ fontWeight: 700, color: 'var(--fas-rewards-success-text)' }}
          >
            {t('rewards.dailyGift.claimedTodaySummary', { reward: todayText })}
          </Typography>
          <Typography
            variant="caption"
            sx={{ color: 'text.secondary', fontWeight: 600, whiteSpace: 'nowrap' }}
          >
            {t('rewards.dailyGift.tomorrowSummary', { reward: tomorrowText })}
          </Typography>
        </Box>
      )}
    </Box>
  );
}
