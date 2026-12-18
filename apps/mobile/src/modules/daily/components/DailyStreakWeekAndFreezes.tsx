import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import AcUnitIcon from '@mui/icons-material/AcUnit';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import StarIcon from '@mui/icons-material/Star';
import { useTranslation } from 'react-i18next';
import type { StreakDayStatus, StreakWeekDay } from '../services/dailyStreakViewModel.js';
import styles from './DailyStreakDropdown.module.scss';

const DAY_CLASS_BY_STATUS: Readonly<Record<StreakDayStatus, string>> = {
  done: styles.dayDone ?? '',
  frozen: styles.dayFrozen ?? '',
  todayPending: styles.dayTodayPending ?? '',
  missed: '',
  future: styles.dayFuture ?? '',
};

function renderDayGlyph(day: StreakWeekDay): ReactNode {
  if (day.status === 'done') return <CheckRoundedIcon sx={{ fontSize: 19 }} />;
  if (day.status === 'frozen') return <AcUnitIcon sx={{ fontSize: 17 }} />;
  if (day.status === 'todayPending') {
    return <LocalFireDepartmentIcon sx={{ fontSize: 17, color: 'festive.mango.main' }} />;
  }
  return null;
}

function DayFooterBadge({
  day,
  todayTag,
}: {
  readonly day: StreakWeekDay;
  readonly todayTag: string;
}): ReactNode {
  return (
    <Box sx={{ minHeight: 14, display: 'flex', alignItems: 'center', gap: '1px' }}>
      {day.status === 'done' &&
        [1, 2, 3].map((n) => (
          <StarIcon
            key={n}
            sx={{ fontSize: 9, color: n <= day.stars ? 'warning.main' : 'action.disabled' }}
          />
        ))}
      {day.status === 'todayPending' && (
        <Typography
          variant="caption"
          sx={{ fontSize: '0.58rem', fontWeight: 800, color: 'festive.mango.main' }}
        >
          {todayTag}
        </Typography>
      )}
    </Box>
  );
}

function StreakDayCell({
  day,
  label,
  todayTag,
}: {
  readonly day: StreakWeekDay;
  readonly label: string;
  readonly todayTag: string;
}): ReactNode {
  return (
    <Box
      data-testid={`streak-day-${day.weekdayIndex}`}
      data-day-status={day.status}
      sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.4 }}
    >
      <Typography
        variant="caption"
        sx={{
          fontWeight: day.isToday ? 900 : 700,
          color: day.isToday ? 'festive.mango.main' : 'text.secondary',
        }}
      >
        {label}
      </Typography>
      <Box className={`${styles.dayCircle} ${DAY_CLASS_BY_STATUS[day.status]}`}>
        {renderDayGlyph(day)}
      </Box>
      <DayFooterBadge day={day} todayTag={todayTag} />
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
  const todayTag = t('daily.streakPage.todayTag');
  return (
    <Paper variant="outlined" sx={{ p: 1.5, borderRadius: '18px', borderWidth: 1.5 }}>
      <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1 }}>
        {t('daily.streakPage.weekTitle')}
      </Typography>
      <Box
        data-testid="streak-week-strip"
        sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 0.5 }}
      >
        {weekDays.map((day) => (
          <StreakDayCell
            key={day.dateKey}
            day={day}
            label={labels[day.weekdayIndex] ?? ''}
            todayTag={todayTag}
          />
        ))}
      </Box>
    </Paper>
  );
}
