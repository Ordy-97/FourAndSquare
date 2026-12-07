import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import TimerOutlinedIcon from '@mui/icons-material/TimerOutlined';
import { ARENA_TARGET_SCORE_OPTIONS, ARENA_TURN_TIMER_OPTIONS } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import styles from './ArenaStyles.module.scss';

export const optionTileClass = (a: boolean) =>
  a ? `${styles.optionTile} ${styles.optionTileActive}` : styles.optionTile;

export function OptionSectionLabel({
  icon,
  text,
}: {
  readonly icon: ReactNode;
  readonly text: string;
}): ReactNode {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
      <span className={styles.trayIconBadge}>{icon}</span>
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.05em' }}
      >
        {text}
      </Typography>
    </Box>
  );
}

export function TimerRow({
  value,
  onChange,
}: {
  readonly value: 10 | 15 | 20;
  readonly onChange: (v: 10 | 15 | 20) => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box className={styles.optionTray}>
      <OptionSectionLabel
        icon={<TimerOutlinedIcon fontSize="small" color="primary" />}
        text={t('arena.turnTimerLabel')}
      />
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1 }}>
        {ARENA_TURN_TIMER_OPTIONS.map((sec) => (
          <Box
            key={sec}
            component="button"
            type="button"
            aria-pressed={value === sec}
            data-testid={`arena-timer-${sec}`}
            onClick={() => onChange(sec)}
            className={optionTileClass(value === sec)}
          >
            <Typography variant="subtitle2" sx={{ fontWeight: 900 }}>
              {sec} s
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

export function TargetRow({
  value,
  onChange,
}: {
  readonly value: 0 | 3 | 5 | 10;
  readonly onChange: (v: 0 | 3 | 5 | 10) => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box className={styles.optionTray}>
      <OptionSectionLabel
        icon={<EmojiEventsOutlinedIcon fontSize="small" color="primary" />}
        text={t('arena.targetScoreLabel')}
      />
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1 }}>
        {ARENA_TARGET_SCORE_OPTIONS.map((pt) => (
          <Box
            key={pt}
            component="button"
            type="button"
            aria-pressed={value === pt}
            data-testid={`arena-target-${pt}`}
            onClick={() => onChange(pt)}
            className={optionTileClass(value === pt)}
          >
            <Typography variant="caption" sx={{ fontWeight: 800, fontSize: '0.78rem' }}>
              {pt === 0 ? t('arena.targetOpenGrid') : t('arena.targetPoints', { count: pt })}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
