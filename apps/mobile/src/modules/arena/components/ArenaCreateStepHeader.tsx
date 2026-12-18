import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import { useTranslation } from 'react-i18next';
import type { TerrainSelectionValue } from '../../../shared/ui/index.js';
import { formatArenaTerrainLabel } from './arenaTerrainDisplay.js';
import styles from './ArenaStyles.module.scss';

export type CreateStep = 'config' | 'stake';

const SUMMARY_ROW_SX = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  flexWrap: 'nowrap',
  gap: 0.75,
  px: 1.25,
  py: 0.5,
  borderRadius: 2,
  bgcolor: 'action.hover',
} as const;

export function CreateStepBar({
  step,
  onStepChange,
}: {
  readonly step: CreateStep;
  readonly onStepChange: (next: CreateStep) => void;
}): ReactNode {
  const { t } = useTranslation();
  const cls = (active: boolean) =>
    active ? `${styles.segmentedOption} ${styles.segmentedOptionActive}` : styles.segmentedOption;
  return (
    <Box
      data-testid="arena-step-indicator"
      className={styles.segmentedTrack}
      sx={{ p: '4px', gap: '4px' }}
    >
      <Box
        component="button"
        type="button"
        onClick={() => onStepChange('config')}
        className={cls(step === 'config')}
        sx={{ minHeight: 38, fontSize: '0.78rem' }}
      >
        {t('arena.stepConfigBadge')}
      </Box>
      <Box
        component="button"
        type="button"
        onClick={() => onStepChange('stake')}
        className={cls(step === 'stake')}
        sx={{ minHeight: 38, fontSize: '0.78rem' }}
      >
        {t('arena.stepStakeBadge')}
      </Box>
    </Box>
  );
}

const BACK_BTN_SX = {
  minHeight: 34,
  px: 1.25,
  borderRadius: 2,
  fontWeight: 800,
  flexShrink: 0,
  whiteSpace: 'nowrap',
} as const;

export function RulesSummaryStrip(p: {
  readonly gridSize: 5 | 6 | 8;
  readonly terrain?: TerrainSelectionValue;
  readonly turnSeconds: 10 | 15 | 20;
  readonly targetScore: 0 | 3 | 5 | 10;
  readonly onBack: () => void;
}): ReactNode {
  const { t } = useTranslation();
  const target =
    p.targetScore === 0
      ? t('arena.targetOpenGrid')
      : t('arena.targetPoints', { count: p.targetScore });
  const terrainText = p.terrain
    ? formatArenaTerrainLabel({ gridSize: p.gridSize, ...p.terrain }, t)
    : `${p.gridSize}×${p.gridSize}`;
  const summaryText = `${terrainText} · ${p.turnSeconds} s · ${target}`;
  return (
    <Box
      className={styles.optionTray}
      sx={{ ...SUMMARY_ROW_SX, bgcolor: 'transparent' }}
      data-testid="arena-rules-summary"
    >
      <Typography variant="caption" noWrap sx={{ fontWeight: 900, minWidth: 0, flex: 1 }}>
        {summaryText}
      </Typography>
      <Button
        size="small"
        variant="outlined"
        startIcon={<EditOutlinedIcon fontSize="small" />}
        data-testid="arena-step-back-btn"
        onClick={p.onBack}
        sx={BACK_BTN_SX}
      >
        {t('arena.editRulesButton')}
      </Button>
    </Box>
  );
}

export function StepHeading({ title }: { readonly title: string }): ReactNode {
  return (
    <Typography
      variant="subtitle1"
      sx={{ fontWeight: 900, lineHeight: 1.2, letterSpacing: '-0.01em' }}
    >
      {title}
    </Typography>
  );
}
