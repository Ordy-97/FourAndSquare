import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import LocalFireDepartmentOutlinedIcon from '@mui/icons-material/LocalFireDepartmentOutlined';
import { useTranslation } from 'react-i18next';
import type { DailyStreakViewModel } from '../services/dailyStreakViewModel.js';
import styles from './DailyStreakDropdown.module.scss';

function getHeroMeta(vm: DailyStreakViewModel, unlocked: boolean) {
  if (!unlocked) {
    return {
      banner: styles.heroBannerIdle,
      halo: styles.flameHaloIdle,
      iconColor: 'text.secondary',
      statusKey: 'daily.streakPage.statusLocked',
      lit: false,
    };
  }
  if (vm.solvedToday) {
    return {
      banner: styles.heroBannerLit,
      halo: styles.flameHaloLit,
      iconColor: 'festive.mango.main',
      statusKey: 'daily.streakPage.statusDone',
      lit: true,
    };
  }
  if (vm.savedByFreeze) {
    return {
      banner: styles.heroBannerFrozen,
      halo: styles.flameHaloFrozen,
      iconColor: 'festive.lagoon.main',
      statusKey: 'daily.streakPage.statusFrozen',
      lit: true,
    };
  }
  return {
    banner: styles.heroBannerIdle,
    halo: styles.flameHaloIdle,
    iconColor: 'text.secondary',
    statusKey: vm.streak > 0 ? 'daily.streakPage.statusPending' : 'daily.streakPage.statusZero',
    lit: false,
  };
}

function HeroFlameMedallion({
  halo,
  lit,
  iconColor,
}: {
  readonly halo: string | undefined;
  readonly lit: boolean;
  readonly iconColor: string;
}): ReactNode {
  return (
    <Box className={halo}>
      {lit ? (
        <LocalFireDepartmentIcon sx={{ fontSize: 46, color: iconColor }} />
      ) : (
        <LocalFireDepartmentOutlinedIcon sx={{ fontSize: 46, color: iconColor }} />
      )}
    </Box>
  );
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
    <Box
      className={meta.banner}
      sx={{ px: 2, py: 2, display: 'flex', alignItems: 'center', gap: 2 }}
    >
      <HeroFlameMedallion halo={meta.halo} lit={meta.lit} iconColor={meta.iconColor} />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          variant="h5"
          data-testid="streak-page-count"
          sx={{ fontWeight: 900, lineHeight: 1.1, letterSpacing: '-0.02em' }}
        >
          {t('daily.streakPage.dayCount', { count: vm.streak })}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4, fontWeight: 600 }}>
          {t(meta.statusKey)}
        </Typography>
        <Chip
          size="small"
          icon={<EmojiEventsIcon sx={{ color: 'warning.main' }} />}
          label={t('daily.streakPage.bestRecord', { count: vm.bestStreak })}
          sx={{
            mt: 0.9,
            fontWeight: 800,
            bgcolor: 'background.paper',
            border: 1,
            borderColor: 'divider',
          }}
        />
      </Box>
    </Box>
  );
}
