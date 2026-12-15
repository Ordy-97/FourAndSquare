import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import CardGiftcardOutlinedIcon from '@mui/icons-material/CardGiftcardOutlined';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useTranslation } from 'react-i18next';
import { CornerstoneIcon } from '../../sanctuary/index.js';
import { DAILY_STREAK_CHESTS, type DailyStreakChestReward } from '../config/dailyConfig.js';
import type { DailyStreakViewModel } from '../services/dailyStreakViewModel.js';

const CHEST_CARD_BASE_SX = {
  p: 0.85,
  borderRadius: '12px',
  border: 1.5,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 0.25,
} as const;

function MilestoneChestCard({
  chest,
  reached,
  label,
}: {
  readonly chest: DailyStreakChestReward;
  readonly reached: boolean;
  readonly label: string;
}): ReactNode {
  return (
    <Box
      sx={{
        ...CHEST_CARD_BASE_SX,
        borderColor: reached ? 'success.main' : 'divider',
        bgcolor: reached ? 'action.selected' : 'background.default',
      }}
    >
      {reached ? (
        <CheckCircleIcon sx={{ fontSize: 18, color: 'success.main' }} />
      ) : (
        <CardGiftcardOutlinedIcon sx={{ fontSize: 18, color: 'warning.main' }} />
      )}
      <Typography variant="caption" sx={{ fontWeight: 900 }}>
        {label}
      </Typography>
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ fontSize: '0.66rem', fontWeight: 700 }}
      >
        +{chest.coins}
      </Typography>
    </Box>
  );
}

export function StreakMilestonesRow({ vm }: { readonly vm: DailyStreakViewModel }): ReactNode {
  const { t } = useTranslation();
  return (
    <Paper variant="outlined" sx={{ p: 1.5, borderRadius: '18px', borderWidth: 1.5 }}>
      <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1 }}>
        {t('daily.streakPage.milestonesTitle')}
      </Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 0.75, mb: 1 }}>
        {DAILY_STREAK_CHESTS.map((chest) => {
          const reached =
            vm.streak >= chest.milestoneDays || vm.claimedMilestones.includes(chest.milestoneDays);
          return (
            <MilestoneChestCard
              key={chest.milestoneDays}
              chest={chest}
              reached={reached}
              label={t('daily.streakPage.milestoneLabel', { days: chest.milestoneDays })}
            />
          );
        })}
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.65 }}>
        <CornerstoneIcon size={15} />
        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
          {t('daily.streakPage.stonesPerDayHint')}
        </Typography>
      </Box>
    </Paper>
  );
}
