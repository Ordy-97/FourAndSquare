import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import KeyboardArrowUpRoundedIcon from '@mui/icons-material/KeyboardArrowUpRounded';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import LocalFireDepartmentOutlinedIcon from '@mui/icons-material/LocalFireDepartmentOutlined';
import { useTranslation } from 'react-i18next';
import type { DailyStreakViewModel } from '../services/dailyStreakViewModel.js';
import styles from './DailyStreakDropdown.module.scss';

function getHeroMeta(vm: DailyStreakViewModel, unlocked: boolean) {
  if (!unlocked) {
    return {
      halo: styles.flameHaloIdle,
      iconColor: 'text.secondary',
      statusKey: 'daily.streakPage.statusLocked',
      lit: false,
    };
  }
  if (vm.solvedToday) {
    return {
      halo: styles.flameHaloLit,
      iconColor: 'festive.mango.main',
      statusKey: 'daily.streakPage.statusDone',
      lit: true,
    };
  }
  if (vm.savedByFreeze) {
    return {
      halo: styles.flameHaloFrozen,
      iconColor: 'festive.lagoon.main',
      statusKey: 'daily.streakPage.statusFrozen',
      lit: true,
    };
  }
  return {
    halo: styles.flameHaloIdle,
    iconColor: 'text.secondary',
    statusKey: vm.streak > 0 ? 'daily.streakPage.statusPending' : 'daily.streakPage.statusZero',
    lit: false,
  };
}

export function StreakHeroSection({
  vm,
  unlocked,
}: {
  readonly vm: DailyStreakViewModel;
  readonly unlocked: boolean;
}): ReactNode {
  const { t } = useTranslation();
  const meta = getHeroMeta(vm, unlocked);
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.75 }}>
      <Box className={meta.halo}>
        {meta.lit ? (
          <LocalFireDepartmentIcon sx={{ fontSize: 42, color: meta.iconColor }} />
        ) : (
          <LocalFireDepartmentOutlinedIcon sx={{ fontSize: 42, color: meta.iconColor }} />
        )}
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          variant="h6"
          data-testid="streak-page-count"
          sx={{ fontWeight: 800, lineHeight: 1.15 }}
        >
          {t('daily.streakPage.dayCount', { count: vm.streak })}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.35 }}>
          {t(meta.statusKey)}
        </Typography>
        <Chip
          size="small"
          icon={<EmojiEventsOutlinedIcon />}
          label={t('daily.streakPage.bestRecord', { count: vm.bestStreak })}
          variant="outlined"
          sx={{ mt: 0.75, fontWeight: 700 }}
        />
      </Box>
    </Box>
  );
}

function resolveCtaLabel(
  unlocked: boolean,
  solvedToday: boolean,
  t: (key: string) => string,
): string {
  if (!unlocked) return t('daily.streakPage.continueAdventureBtn');
  return solvedToday ? t('daily.streakPage.viewDailyBtn') : t('daily.streakPage.playTodayBtn');
}

export function StreakPanelFooter(p: {
  readonly unlocked: boolean;
  readonly solvedToday: boolean;
  readonly countdown: string;
  readonly onAction: () => void;
  readonly onClose: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
      <Button
        fullWidth
        variant={p.solvedToday || !p.unlocked ? 'outlined' : 'contained'}
        onClick={p.onAction}
        data-testid="streak-page-cta"
        sx={{ minHeight: 44, fontWeight: 800, borderRadius: '14px' }}
      >
        {resolveCtaLabel(p.unlocked, p.solvedToday, t)}
      </Button>
      {p.unlocked && p.solvedToday && (
        <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'center' }}>
          {t('daily.result.nextIn', { countdown: p.countdown })}
        </Typography>
      )}
      <Button
        size="small"
        color="inherit"
        onClick={p.onClose}
        endIcon={<KeyboardArrowUpRoundedIcon />}
        data-testid="streak-page-collapse"
        sx={{ alignSelf: 'center', minHeight: 44, color: 'text.secondary', fontWeight: 700 }}
      >
        {t('daily.streakPage.collapseBtn')}
      </Button>
    </Box>
  );
}
