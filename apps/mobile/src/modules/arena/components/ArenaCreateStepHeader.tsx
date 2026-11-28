import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import { useTranslation } from 'react-i18next';
import styles from './ArenaStyles.module.scss';

export type CreateStep = 'config' | 'stake';

const SUMMARY_ROW_SX = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 1,
  px: 1.25,
  py: 0.75,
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

export function RulesSummaryStrip(p: {
  readonly gridSize: 5 | 6 | 8;
  readonly turnSeconds: 10 | 15 | 20;
  readonly targetScore: 0 | 3 | 5 | 10;
  readonly onBack: () => void;
}): ReactNode {
  const { t } = useTranslation();
  const target =
    p.targetScore === 0
      ? t('arena.targetOpenGrid')
      : t('arena.targetPoints', { count: p.targetScore });
  return (
    <Box sx={SUMMARY_ROW_SX}>
      <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 0.5 }}>
        <Chip size="small" label={`${p.gridSize}×${p.gridSize}`} variant="outlined" />
        <Chip size="small" label={`${p.turnSeconds} s`} variant="outlined" />
        <Chip size="small" label={target} variant="outlined" />
      </Box>
      <Button
        size="small"
        variant="text"
        startIcon={<EditOutlinedIcon fontSize="small" />}
        data-testid="arena-step-back-btn"
        onClick={p.onBack}
        sx={{ minHeight: 36, fontWeight: 800, flexShrink: 0 }}
      >
        {t('arena.editRulesButton')}
      </Button>
    </Box>
  );
}

export function StepHeading({ title }: { readonly title: string }): ReactNode {
  return (
    <Typography variant="subtitle1" sx={{ fontWeight: 900, lineHeight: 1.2 }}>
      {title}
    </Typography>
  );
}
