import { useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { useTranslation } from 'react-i18next';
import { isReducedMotionPreferred } from '../../../board/index.js';
import { MascotAvatar } from '../MascotAvatar.js';
import { formatCoachText } from '../formatCoachText.js';
import styles from './CoachWelcomeOverlay.module.scss';

export interface CoachWelcomeOverlayProps {
  readonly open: boolean;
  readonly onComplete: () => void;
}

const START_BTN_SX = {
  minHeight: 48,
  borderRadius: '14px',
  fontWeight: 900,
  textTransform: 'none',
  fontSize: '1rem',
  boxShadow: 'var(--fas-arena-btn-emerald-shadow)',
  background: 'var(--fas-arena-btn-emerald-bg)',
} as const;

function CoachWelcomeCta({
  leaving,
  onStart,
}: {
  readonly leaving: boolean;
  readonly onStart: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box className={leaving ? styles.textLeaving : styles.revealCta}>
      <Button
        variant="contained"
        fullWidth
        startIcon={<PlayArrowIcon />}
        data-testid="coach-welcome-start-btn"
        onClick={onStart}
        sx={START_BTN_SX}
      >
        {formatCoachText(t('adventure.welcome.start'))}
      </Button>
    </Box>
  );
}

function CoachWelcomeCard({
  leaving,
  onStart,
}: {
  readonly leaving: boolean;
  readonly onStart: () => void;
}): ReactNode {
  const { t } = useTranslation();
  const textCls = leaving ? styles.textLeaving : undefined;
  const mascotCls = leaving ? styles.mascotDocking : styles.mascotSwirl;
  return (
    <Box className={`${styles.card} ${leaving ? styles.cardLeaving : ''}`.trim()}>
      <Box className={`${styles.mascotStage} ${mascotCls}`}>
        <MascotAvatar expression="happy" size={76} testId="coach-welcome-mascot" />
      </Box>
      <Typography variant="h6" sx={{ fontWeight: 900 }} className={textCls ?? styles.revealTitle}>
        {formatCoachText(t('adventure.welcome.title'))}
      </Typography>
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ fontWeight: 600 }}
        className={textCls ?? styles.revealSubtitle}
      >
        {formatCoachText(t('adventure.welcome.subtitle'))}
      </Typography>
      <CoachWelcomeCta leaving={leaving} onStart={onStart} />
    </Box>
  );
}

export function CoachWelcomeOverlay({ open, onComplete }: CoachWelcomeOverlayProps): ReactNode {
  const { t } = useTranslation();
  const [leaving, setLeaving] = useState(false);
  if (!open) return null;

  const handleStart = () => {
    if (leaving) return;
    if (isReducedMotionPreferred()) {
      onComplete();
      return;
    }
    setLeaving(true);
    setTimeout(onComplete, 420);
  };

  return (
    <Box
      role="dialog"
      aria-modal="true"
      aria-label={t('adventure.welcome.title')}
      data-testid="coach-welcome-overlay"
      className={`${styles.backdrop} ${leaving ? styles.backdropLeaving : ''}`.trim()}
    >
      <CoachWelcomeCard leaving={leaving} onStart={handleStart} />
    </Box>
  );
}
