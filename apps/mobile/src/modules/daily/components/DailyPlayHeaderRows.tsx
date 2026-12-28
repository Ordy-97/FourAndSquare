import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import LightbulbOutlinedIcon from '@mui/icons-material/LightbulbOutlined';
import ReplayIcon from '@mui/icons-material/Replay';
import type { DailyFamilyId } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import {
  formatDailyFamiliesLabel,
  formatDailyFamiliesRule,
  getDailyFamilyIcon,
} from '../config/dailyFamilyUi.js';

const TOUCH_BTN_SX = {
  minWidth: 44,
  minHeight: 44,
  borderRadius: '12px',
  bgcolor: 'background.paper',
  border: '1px solid',
  borderColor: 'divider',
} as const;

export function DailyHeaderTopRow(p: {
  readonly dateLabel: string;
  readonly onBack: () => void;
  readonly onRestart: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
      <IconButton
        onClick={p.onBack}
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
        sx={{ fontWeight: 800, textAlign: 'center', fontSize: '1.02rem' }}
      >
        {t('daily.screen.title', { date: p.dateLabel })}
      </Typography>
      <IconButton
        onClick={p.onRestart}
        aria-label={t('daily.screen.restart')}
        data-testid="daily-restart-btn"
        sx={TOUCH_BTN_SX}
      >
        <ReplayIcon />
      </IconButton>
    </Box>
  );
}

function DailyHeaderHintAction(p: {
  readonly canShowHint: boolean;
  readonly hintUsed: boolean;
  readonly onHint: () => void;
}): ReactNode {
  const { t } = useTranslation();
  if (p.hintUsed) {
    return (
      <Chip
        size="small"
        color="warning"
        variant="outlined"
        data-testid="daily-hint-active-chip"
        label={t('daily.screen.hintActiveNote')}
        sx={{ fontWeight: 700, flexShrink: 0 }}
      />
    );
  }
  if (!p.canShowHint) return null;
  return (
    <Button
      size="small"
      variant="text"
      color="warning"
      startIcon={<LightbulbOutlinedIcon />}
      onClick={p.onHint}
      aria-label={t('daily.screen.hintAria')}
      data-testid="daily-hint-btn"
      sx={{ minHeight: 44, px: 1, fontWeight: 800, flexShrink: 0 }}
    >
      {t('daily.screen.hintBtn')}
    </Button>
  );
}

export function DailyFamilyRuleRow(p: {
  readonly families: readonly DailyFamilyId[];
  readonly canShowHint: boolean;
  readonly hintUsed: boolean;
  readonly onHint: () => void;
}): ReactNode {
  const { t } = useTranslation();
  const primary = p.families[0] ?? 'classicTight';
  const Icon = getDailyFamilyIcon(primary);
  const label = formatDailyFamiliesLabel(p.families, t);
  const rule = formatDailyFamiliesRule(p.families, t);
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 0.75 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, minWidth: 0, flex: 1 }}>
        <Icon sx={{ fontSize: 16, color: 'primary.main', flexShrink: 0 }} />
        <Typography
          variant="caption"
          data-testid="daily-family-rule-line"
          sx={{ fontWeight: 700, color: 'text.secondary', lineHeight: 1.25 }}
        >
          {`${label} : ${rule}`}
        </Typography>
      </Box>
      <DailyHeaderHintAction canShowHint={p.canShowHint} hintUsed={p.hintUsed} onHint={p.onHint} />
    </Box>
  );
}
