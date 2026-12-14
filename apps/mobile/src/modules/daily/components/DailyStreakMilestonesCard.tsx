import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import CardGiftcardOutlinedIcon from '@mui/icons-material/CardGiftcardOutlined';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useTranslation } from 'react-i18next';
import { DAILY_STREAK_CHESTS } from '../config/dailyConfig.js';
import type { DailyStreakViewModel } from '../services/dailyStreakViewModel.js';

export function StreakMilestonesRow({ vm }: { readonly vm: DailyStreakViewModel }): ReactNode {
  const { t } = useTranslation();
  return (
    <Paper variant="outlined" sx={{ p: 1.5, borderRadius: '16px' }}>
      <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1 }}>
        {t('daily.streakPage.milestonesTitle')}
      </Typography>
      <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', mb: 0.75 }}>
        {DAILY_STREAK_CHESTS.map((chest) => {
          const reached =
            vm.streak >= chest.milestoneDays || vm.claimedMilestones.includes(chest.milestoneDays);
          return (
            <Chip
              key={chest.milestoneDays}
              size="small"
              icon={reached ? <CheckCircleIcon /> : <CardGiftcardOutlinedIcon />}
              color={reached ? 'success' : 'default'}
              variant={reached ? 'filled' : 'outlined'}
              label={`${t('daily.streakPage.milestoneLabel', { days: chest.milestoneDays })} · +${chest.coins}`}
              sx={{ fontWeight: 700 }}
            />
          );
        })}
      </Box>
      <Typography variant="caption" color="text.secondary">
        {t('daily.streakPage.stonesPerDayHint')}
      </Typography>
    </Paper>
  );
}
