import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import AcUnitIcon from '@mui/icons-material/AcUnit';
import { useTranslation } from 'react-i18next';
import { STREAK_FREEZE_MAX, STREAK_FREEZE_MILESTONE_DAYS } from '../config/dailyConfig.js';
import type { DailyStreakViewModel } from '../services/dailyStreakViewModel.js';
import styles from './DailyStreakDropdown.module.scss';

function FreezeShieldSlot({
  active,
  label,
}: {
  readonly active: boolean;
  readonly label: string;
}): ReactNode {
  return (
    <Box
      className={active ? styles.freezeSlotActive : styles.freezeSlotEmpty}
      sx={{
        py: 0.9,
        px: 1,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 0.6,
      }}
    >
      <AcUnitIcon sx={{ fontSize: 20, color: active ? 'festive.lagoon.main' : 'text.disabled' }} />
      <Typography
        variant="caption"
        sx={{ fontWeight: 800, color: active ? 'festive.lagoon.main' : 'text.secondary' }}
      >
        {label}
      </Typography>
    </Box>
  );
}

function FreezesSlotGrid({ freezes }: { readonly freezes: number }): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: `repeat(${STREAK_FREEZE_MAX}, 1fr)`, gap: 1 }}>
      {Array.from({ length: STREAK_FREEZE_MAX }, (_, idx) => {
        const active = idx < freezes;
        return (
          <FreezeShieldSlot
            key={idx}
            active={active}
            label={t(
              active ? 'daily.streakPage.freezeSlotReady' : 'daily.streakPage.freezeSlotEmpty',
            )}
          />
        );
      })}
    </Box>
  );
}

export function StreakFreezesCard({ vm }: { readonly vm: DailyStreakViewModel }): ReactNode {
  const { t } = useTranslation();
  const remaining = STREAK_FREEZE_MILESTONE_DAYS - vm.freezeCycleDays;
  const pct = Math.round((vm.freezeCycleDays / STREAK_FREEZE_MILESTONE_DAYS) * 100);
  return (
    <Paper variant="outlined" sx={{ p: 1.5, borderRadius: '18px', borderWidth: 1.5 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
          {t('daily.streakPage.freezesTitle')}
        </Typography>
        <Typography
          variant="caption"
          data-testid="streak-freezes-count"
          sx={{ fontWeight: 800, color: 'festive.lagoon.main' }}
        >
          {t('daily.streakPage.freezesCount', { count: vm.freezes, max: STREAK_FREEZE_MAX })}
        </Typography>
      </Box>
      <FreezesSlotGrid freezes={vm.freezes} />
      {vm.freezes < STREAK_FREEZE_MAX && (
        <Box sx={{ mt: 1 }}>
          <LinearProgress
            variant="determinate"
            value={pct}
            sx={{ height: 6, borderRadius: 999, mb: 0.5 }}
          />
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
            {t('daily.streakPage.nextFreezeIn', { days: remaining })}
          </Typography>
        </Box>
      )}
    </Paper>
  );
}
