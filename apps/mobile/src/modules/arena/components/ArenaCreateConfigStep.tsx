import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { useTranslation } from 'react-i18next';
import type { TerrainSelectionValue } from '../../../shared/ui/index.js';
import { tactileCtaSx } from './arenaButtonSx.js';
import { StepHeading } from './ArenaCreateStepHeader.js';
import { RoomOptionsToggles } from './RoomOptionsToggles.js';
import styles from './ArenaStyles.module.scss';

export interface CreateStepSharedProps {
  readonly gridSize: 5 | 6 | 8;
  readonly terrain?: TerrainSelectionValue;
  readonly turnSeconds: 10 | 15 | 20;
  readonly targetScore: 0 | 3 | 5 | 10;
}

function NextToStakeButton({ onNext }: { readonly onNext: () => void }): ReactNode {
  const { t } = useTranslation();
  return (
    <Button
      variant="contained"
      size="large"
      fullWidth
      endIcon={<ArrowForwardIcon />}
      data-testid="arena-step-next-btn"
      onClick={onNext}
      sx={tactileCtaSx('primary')}
    >
      {t('arena.nextToStakeButton')}
    </Button>
  );
}

export function CreateConfigStep(
  p: CreateStepSharedProps & {
    readonly onTerrainChange?: (next: TerrainSelectionValue) => void;
    readonly onGridChange: (v: 5 | 6 | 8) => void;
    readonly onTimerChange: (v: 10 | 15 | 20) => void;
    readonly onTargetChange: (v: 0 | 3 | 5 | 10) => void;
    readonly onNext: () => void;
  },
): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      key="config"
      className={styles.stepSlideIn}
      sx={{ display: 'flex', flexDirection: 'column', gap: 1.75 }}
    >
      <StepHeading title={t('arena.stepConfigHeading')} />
      <RoomOptionsToggles
        gridSize={p.gridSize}
        terrain={p.terrain}
        onTerrainChange={p.onTerrainChange}
        turnSeconds={p.turnSeconds}
        targetScore={p.targetScore}
        onGridChange={p.onGridChange}
        onTimerChange={p.onTimerChange}
        onTargetChange={p.onTargetChange}
      />
      <NextToStakeButton onNext={p.onNext} />
    </Box>
  );
}
