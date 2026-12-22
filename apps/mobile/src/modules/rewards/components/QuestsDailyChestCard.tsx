import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { ChestArt } from './ChestArt.js';
import styles from './RewardsAnimations.module.scss';

export interface QuestsDailyChestCardProps {
  readonly claimedCount: number;
  readonly total: number;
  readonly dailyChestClaimed: boolean;
  readonly wiggleKey: number;
}

const CARD_SX = {
  display: 'flex',
  alignItems: 'center',
  gap: 2,
  p: 2,
  borderRadius: '18px',
  bgcolor: 'var(--fas-rewards-primary-bg)',
  color: 'var(--fas-rewards-white)',
  boxShadow: '0 4px 0 var(--fas-rewards-primary-dark)',
} as const;

const SEGMENT_SX = {
  flex: 1,
  height: 8,
  borderRadius: 4,
  bgcolor: 'var(--fas-chest-open-ray)',
  '& .MuiLinearProgress-bar': { bgcolor: 'var(--fas-rewards-gold-border)', borderRadius: 4 },
} as const;

export function QuestsDailyChestCard({
  claimedCount,
  total,
  dailyChestClaimed,
  wiggleKey,
}: QuestsDailyChestCardProps): ReactNode {
  const { t } = useTranslation();
  const subtitle = dailyChestClaimed
    ? t('rewards.quests.dailyChestClaimed')
    : t('rewards.quests.dailyChestSubtitle');
  return (
    <Box data-testid="quests-daily-chest-card" sx={CARD_SX}>
      <Box key={wiggleKey} className={wiggleKey > 0 ? styles.questChestWiggle : undefined}>
        <ChestArt kind="argent" size={62} open={dailyChestClaimed} />
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
          {t('rewards.quests.dailyChestTitle')}
        </Typography>
        <Typography variant="caption" sx={{ opacity: 0.9, display: 'block', mb: 1 }}>
          {subtitle}
        </Typography>
        <Box sx={{ display: 'flex', gap: 0.75, mb: 0.6 }}>
          {Array.from({ length: total }, (_, idx) => (
            <LinearProgress
              key={idx}
              variant="determinate"
              value={idx < claimedCount ? 100 : 0}
              sx={SEGMENT_SX}
            />
          ))}
        </Box>
        <Typography variant="caption" sx={{ fontWeight: 700 }}>
          {t('rewards.quests.dailyChestProgress', { done: claimedCount, total })}
        </Typography>
      </Box>
    </Box>
  );
}
