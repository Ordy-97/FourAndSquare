import AddRoundedIcon from '@mui/icons-material/AddRounded';
import RemoveRoundedIcon from '@mui/icons-material/RemoveRounded';
import { Box, Chip, IconButton, Stack, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import styles from './TerrainCarousel.module.scss';
import { clampCustomSelection, type TerrainSelectionValue } from './terrainSelectionStorage.js';

interface CustomTerrainControlsProps {
  readonly value: TerrainSelectionValue;
  readonly onChange: (next: TerrainSelectionValue) => void;
}

const MIN_SIZES = [1, 2, 3] as const;

function SquareSizeChips({
  activeMin,
  maxMinAllowed,
  onSelect,
}: {
  readonly activeMin: number;
  readonly maxMinAllowed: number;
  readonly onSelect: (min: number) => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={0.75}>
      <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ flexShrink: 0 }}>
        {t('arena.terrainSquareSizeLabel')}
      </Typography>
      <Stack direction="row" spacing={0.5}>
        {MIN_SIZES.map((min) => (
          <Chip
            key={min}
            size="small"
            label={t('arena.terrainMinSize', { min })}
            clickable
            disabled={min > maxMinAllowed}
            color={activeMin === min ? 'primary' : 'default'}
            variant={activeMin === min ? 'filled' : 'outlined'}
            onClick={() => onSelect(min)}
            data-testid={`custom-size-${min}`}
            sx={{ minHeight: 34, fontWeight: 800 }}
          />
        ))}
      </Stack>
    </Stack>
  );
}

interface DimensionStepperProps {
  readonly label: string;
  readonly value: number;
  readonly min: number;
  readonly max: number;
  readonly testPrefix: string;
  readonly onStep: (next: number) => void;
}

function StepperControls({
  label,
  value,
  min,
  max,
  testPrefix,
  onStep,
}: DimensionStepperProps): ReactNode {
  return (
    <Stack direction="row" alignItems="center" justifyContent="center">
      <IconButton
        size="small"
        disabled={value <= min}
        onClick={() => onStep(value - 1)}
        data-testid={`${testPrefix}-dec`}
        aria-label={`${label} -`}
        sx={{ minWidth: 44, minHeight: 44 }}
      >
        <RemoveRoundedIcon fontSize="small" />
      </IconButton>
      <Typography variant="body2" fontWeight={900} sx={{ minWidth: 20, textAlign: 'center' }}>
        {value}
      </Typography>
      <IconButton
        size="small"
        disabled={value >= max}
        onClick={() => onStep(value + 1)}
        data-testid={`${testPrefix}-inc`}
        aria-label={`${label} +`}
        sx={{ minWidth: 44, minHeight: 44 }}
      >
        <AddRoundedIcon fontSize="small" />
      </IconButton>
    </Stack>
  );
}

function DimensionStepper(props: DimensionStepperProps): ReactNode {
  return (
    <Box className={styles.stepperCell}>
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ fontWeight: 700, fontSize: '0.68rem', lineHeight: 1 }}
      >
        {props.label}
      </Typography>
      <StepperControls {...props} />
    </Box>
  );
}

function CustomDimensionsRow({ value, onChange }: CustomTerrainControlsProps): ReactNode {
  const { t } = useTranslation();
  return (
    <Stack direction="row" spacing={1}>
      <DimensionStepper
        label={t('arena.terrainRowsLabel')}
        value={value.gridRows}
        min={4}
        max={10}
        testPrefix="custom-rows"
        onStep={(next) => onChange(clampCustomSelection(next, value.gridCols, value.squareSizes))}
      />
      <DimensionStepper
        label={t('arena.terrainColsLabel')}
        value={value.gridCols}
        min={4}
        max={Math.min(9, value.gridRows)}
        testPrefix="custom-cols"
        onStep={(next) => onChange(clampCustomSelection(value.gridRows, next, value.squareSizes))}
      />
    </Stack>
  );
}

export function CustomTerrainControls({ value, onChange }: CustomTerrainControlsProps): ReactNode {
  const maxMinAllowed = Math.max(1, Math.min(value.gridRows, value.gridCols) - 1);
  return (
    <Box className={styles.customPanel} data-testid="custom-terrain-controls">
      <CustomDimensionsRow value={value} onChange={onChange} />
      <SquareSizeChips
        activeMin={value.squareSizes?.min ?? 1}
        maxMinAllowed={maxMinAllowed}
        onSelect={(min) =>
          onChange(
            clampCustomSelection(value.gridRows, value.gridCols, min > 1 ? { min } : undefined),
          )
        }
      />
    </Box>
  );
}
