import type { ReactNode } from 'react';
import Chip from '@mui/material/Chip';
import { useTranslation } from 'react-i18next';
import { formatDailyFamiliesLabel, getDailyFamilyIcon } from '../config/dailyFamilyUi.js';
import type { DailyOutcomeSummary } from '../services/dailyVictoryProcessor.js';

export function ResultFamilyChip({
  outcome,
}: {
  readonly outcome: DailyOutcomeSummary;
}): ReactNode {
  const { t } = useTranslation();
  if (!outcome.families?.length) return null;
  const Icon = getDailyFamilyIcon(outcome.families[0] ?? 'classicTight');
  return (
    <Chip
      size="small"
      variant="outlined"
      icon={<Icon />}
      data-testid="daily-result-family-chip"
      label={formatDailyFamiliesLabel(outcome.families, t)}
      sx={{ fontWeight: 700 }}
    />
  );
}
