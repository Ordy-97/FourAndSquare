import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import RestartAltOutlinedIcon from '@mui/icons-material/RestartAltOutlined';
import TuneOutlinedIcon from '@mui/icons-material/TuneOutlined';
import { useTranslation } from 'react-i18next';
import type { SalonConfig } from '../model/index.js';
import { describeSalonModeSummary } from '../services/index.js';

export interface SalonHeaderProps {
  readonly config: SalonConfig;
  readonly onOpenDrawer: () => void;
  readonly onRestart: () => void;
  readonly onBackToSetup: () => void;
}

function SalonHeaderTitle({
  summary,
  onBack,
}: {
  readonly summary: string;
  readonly onBack: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, minWidth: 0 }}>
      <IconButton
        size="small"
        onClick={onBack}
        aria-label={t('lounge.backToSetup')}
        data-testid="salon-back-btn"
        sx={{ minWidth: 36, minHeight: 36, mr: 0.25 }}
      >
        <ArrowBackIcon fontSize="small" />
      </IconButton>
      <Typography
        variant="h6"
        component="h1"
        sx={{ fontWeight: 800, lineHeight: 1.2, whiteSpace: 'nowrap' }}
        data-testid="salon-title"
      >
        {t('lounge.title')}
      </Typography>
      <Chip
        size="small"
        label={summary}
        variant="outlined"
        color="primary"
        data-testid="salon-mode-chip"
        sx={{ fontWeight: 600, fontSize: '0.75rem', maxWidth: 170 }}
      />
    </Box>
  );
}

function SalonHeaderActions({
  onOpenDrawer,
  onRestart,
}: {
  readonly onOpenDrawer: () => void;
  readonly onRestart: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
      <IconButton
        size="small"
        onClick={onOpenDrawer}
        aria-label={t('lounge.configure')}
        data-testid="salon-config-btn"
        sx={{ minWidth: 40, minHeight: 40 }}
      >
        <TuneOutlinedIcon fontSize="small" />
      </IconButton>
      <IconButton
        size="small"
        onClick={onRestart}
        aria-label={t('lounge.restart')}
        data-testid="salon-restart-btn"
        sx={{ minWidth: 40, minHeight: 40 }}
      >
        <RestartAltOutlinedIcon fontSize="small" />
      </IconButton>
    </Box>
  );
}

const headerRowSx = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  px: 1,
  py: 0.75,
  gap: 1,
} as const;

export function SalonHeader({
  config,
  onOpenDrawer,
  onRestart,
  onBackToSetup,
}: SalonHeaderProps): ReactNode {
  const { t } = useTranslation();
  const summary = describeSalonModeSummary(config, t);

  return (
    <Box sx={headerRowSx}>
      <SalonHeaderTitle summary={summary} onBack={onBackToSetup} />
      <SalonHeaderActions onOpenDrawer={onOpenDrawer} onRestart={onRestart} />
    </Box>
  );
}
