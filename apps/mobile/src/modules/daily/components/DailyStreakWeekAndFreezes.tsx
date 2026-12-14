import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import AcUnitIcon from '@mui/icons-material/AcUnit';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import LocalFireDepartmentOutlinedIcon from '@mui/icons-material/LocalFireDepartmentOutlined';
import { useTranslation } from 'react-i18next';
import { STREAK_FREEZE_MAX, STREAK_FREEZE_MILESTONE_DAYS } from '../config/dailyConfig.js';
import type {
  DailyStreakViewModel,
  StreakDayStatus,
  StreakWeekDay,
} from '../services/dailyStreakViewModel.js';
import styles from './DailyStreakDropdown.module.scss';

const DAY_CLASS_BY_STATUS: Readonly<Record<StreakDayStatus, string>> = {
  done: styles.dayDone ?? '',
  frozen: styles.dayFrozen ?? '',
  todayPending: styles.dayTodayPending ?? '',
  missed: '',
  future: styles.dayFuture ?? '',
};

function renderDayGlyph(day: StreakWeekDay): ReactNode {
  if (day.status === 'done') return <CheckRoundedIcon sx={{ fontSize: 18 }} />;
  if (day.status === 'frozen') return <AcUnitIcon sx={{ fontSize: 16 }} />;
  if (day.status === 'todayPending') {
    return <LocalFireDepartmentOutlinedIcon sx={{ fontSize: 16, color: 'festive.mango.main' }} />;
  }
  return null;
}

function StreakDayCell({
  day,
  label,
}: {
  readonly day: StreakWeekDay;
  readonly label: string;
}): ReactNode {
  return (
    <Box
      data-testid={`streak-day-${day.weekdayIndex}`}
      data-day-status={day.status}
      sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.45 }}
    >
      <Typography
        variant="caption"
        sx={{
          fontWeight: day.isToday ? 800 : 600,
          color: day.isToday ? 'festive.mango.main' : 'text.secondary',
        }}
      >
        {label}
      </Typography>
      <Box className={`${styles.dayCircle} ${DAY_CLASS_BY_STATUS[day.status]}`}>
        {renderDayGlyph(day)}
      </Box>
    </Box>
  );
}

export function StreakWeekStrip({
  weekDays,
}: {
  readonly weekDays: readonly StreakWeekDay[];
}): ReactNode {
  const { t } = useTranslation();
  const labels = t('daily.streakPage.weekdays').split(',');
  return (
    <Paper variant="outlined" sx={{ p: 1.5, borderRadius: '16px' }}>
      <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1 }}>
        {t('daily.streakPage.weekTitle')}
      </Typography>
      <Box
        data-testid="streak-week-strip"
        sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 0.5 }}
      >
        {weekDays.map((day) => (
          <StreakDayCell key={day.dateKey} day={day} label={labels[day.weekdayIndex] ?? ''} />
        ))}
      </Box>
    </Paper>
  );
}

export function StreakFreezesCard({ vm }: { readonly vm: DailyStreakViewModel }): ReactNode {
  const { t } = useTranslation();
  return (
    <Paper variant="outlined" sx={{ p: 1.5, borderRadius: '16px' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
          {t('daily.streakPage.freezesTitle')}
        </Typography>
        <Typography variant="caption" data-testid="streak-freezes-count" sx={{ fontWeight: 700 }}>
          {t('daily.streakPage.freezesCount', { count: vm.freezes, max: STREAK_FREEZE_MAX })}
        </Typography>
      </Box>
      <Box
        sx={{ display: 'grid', gridTemplateColumns: `repeat(${STREAK_FREEZE_MAX}, 1fr)`, gap: 1 }}
      >
        {Array.from({ length: STREAK_FREEZE_MAX }, (_, idx) => {
          const active = idx < vm.freezes;
          return (
            <Box
              key={idx}
              className={active ? styles.freezeSlotActive : styles.freezeSlotEmpty}
              sx={{ py: 0.85, display: 'flex', justifyContent: 'center', alignItems: 'center' }}
            >
              <AcUnitIcon
                sx={{ fontSize: 22, color: active ? 'festive.lagoon.main' : 'text.disabled' }}
              />
            </Box>
          );
        })}
      </Box>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.85 }}>
        {t('daily.streakPage.freezesHint', { days: STREAK_FREEZE_MILESTONE_DAYS })}
      </Typography>
    </Paper>
  );
}
