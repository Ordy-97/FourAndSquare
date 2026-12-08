import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ReplayIcon from '@mui/icons-material/Replay';
import { useTranslation } from 'react-i18next';
import { formatDailyHeaderDate } from '../services/dailyLevelAdapter.js';

export interface DailyPlayHeaderProps {
  readonly dateKey: string;
  readonly targetSquares: number;
  readonly maxMoves: number;
  readonly movesCount: number;
  readonly onBack: () => void;
  readonly onRestart: () => void;
}

const TOUCH_BTN_SX = {
  minWidth: 44,
  minHeight: 44,
  borderRadius: '12px',
  bgcolor: 'background.paper',
  border: '1px solid',
  borderColor: 'divider',
} as const;

const OBJECTIVE_BAR_SX = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 1,
  px: 1.25,
  py: 0.75,
  borderRadius: '12px',
  bgcolor: 'background.paper',
  border: '1px solid',
  borderColor: 'divider',
} as const;

function DailyHeaderTopRow({
  dateLabel,
  onBack,
  onRestart,
}: {
  readonly dateLabel: string;
  readonly onBack: () => void;
  readonly onRestart: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
      <IconButton
        onClick={onBack}
        aria-label={t('daily.screen.backToMap')}
        data-testid="daily-back-btn"
        sx={TOUCH_BTN_SX}
      >
        <ArrowBackIcon />
      </IconButton>
      <Typography
        variant="h6"
        component="h1"
        data-testid="daily-screen-title"
        sx={{ fontWeight: 800, textAlign: 'center', fontSize: '1.05rem' }}
      >
        {t('daily.screen.title', { date: dateLabel })}
      </Typography>
      <IconButton
        onClick={onRestart}
        aria-label={t('daily.screen.restart')}
        data-testid="daily-restart-btn"
        sx={TOUCH_BTN_SX}
      >
        <ReplayIcon />
      </IconButton>
    </Box>
  );
}

export function DailyPlayHeader({
  dateKey,
  targetSquares,
  maxMoves,
  movesCount,
  onBack,
  onRestart,
}: DailyPlayHeaderProps): ReactNode {
  const { t, i18n } = useTranslation();
  const locale = i18n.language.startsWith('en') ? 'en' : 'fr';
  const dateLabel = formatDailyHeaderDate(dateKey, locale);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75, mb: 0.5 }}>
      <DailyHeaderTopRow dateLabel={dateLabel} onBack={onBack} onRestart={onRestart} />
      <Box sx={OBJECTIVE_BAR_SX}>
        <Typography
          variant="body2"
          data-testid="daily-objective-text"
          sx={{ fontWeight: 700, color: 'text.primary' }}
        >
          {t('daily.screen.objective', { target: targetSquares, maxMoves })}
        </Typography>
        <Chip
          size="small"
          color={movesCount >= maxMoves ? 'warning' : 'primary'}
          variant="outlined"
          data-testid="daily-moves-counter"
          label={t('daily.screen.movesCounter', { moves: movesCount, maxMoves })}
          sx={{ fontWeight: 800, flexShrink: 0 }}
        />
      </Box>
    </Box>
  );
}
