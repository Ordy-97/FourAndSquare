import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import KeyboardArrowUpRoundedIcon from '@mui/icons-material/KeyboardArrowUpRounded';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import { useTranslation } from 'react-i18next';
import styles from './DailyStreakDropdown.module.scss';

function resolveCtaLabel(
  unlocked: boolean,
  solvedToday: boolean,
  t: (key: string) => string,
): string {
  if (!unlocked) return t('daily.streakPage.continueAdventureBtn');
  return solvedToday ? t('daily.streakPage.viewDailyBtn') : t('daily.streakPage.playTodayBtn');
}

const COLLAPSE_BTN_SX = {
  alignSelf: 'center',
  minHeight: 44,
  color: 'text.secondary',
  fontWeight: 700,
  flexDirection: 'column',
  gap: 0.35,
} as const;

export function StreakPanelFooter(p: {
  readonly unlocked: boolean;
  readonly solvedToday: boolean;
  readonly countdown: string;
  readonly onAction: () => void;
  readonly onClose: () => void;
}): ReactNode {
  const { t } = useTranslation();
  const isPrimaryPlay = p.unlocked && !p.solvedToday;
  const variant = isPrimaryPlay ? 'contained' : 'outlined';
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
      <Button
        fullWidth
        variant={variant}
        startIcon={isPrimaryPlay ? <PlayArrowRoundedIcon /> : undefined}
        onClick={p.onAction}
        data-testid="streak-page-cta"
        className={isPrimaryPlay ? styles.playButton3d : undefined}
        sx={{ minHeight: 48, fontWeight: 800, fontSize: '0.95rem', borderRadius: '14px' }}
      >
        {resolveCtaLabel(p.unlocked, p.solvedToday, t)}
      </Button>
      {p.unlocked && p.solvedToday && (
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ textAlign: 'center', fontWeight: 600 }}
        >
          {t('daily.result.nextIn', { countdown: p.countdown })}
        </Typography>
      )}
      <Button
        size="small"
        color="inherit"
        onClick={p.onClose}
        endIcon={<KeyboardArrowUpRoundedIcon />}
        data-testid="streak-page-collapse"
        sx={COLLAPSE_BTN_SX}
      >
        <Box className={styles.gripBar} />
        {t('daily.streakPage.collapseBtn')}
      </Button>
    </Box>
  );
}
