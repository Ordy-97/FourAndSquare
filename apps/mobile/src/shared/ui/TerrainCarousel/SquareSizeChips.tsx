import type { SquareSizesConfig } from '@fourandsquare/game-core';
import { Chip, Stack, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { hasSquareSizeRestriction } from './terrainSelectionStorage.js';

const SIZE_CHOICES = [1, 2, 3, 'all'] as const;
type SizeChoice = (typeof SIZE_CHOICES)[number];

function isChoiceSelected(choice: SizeChoice, squareSizes?: SquareSizesConfig): boolean {
  if (choice === 'all') return !hasSquareSizeRestriction(squareSizes);
  return squareSizes?.max === choice;
}

function SizeChip({
  choice,
  squareSizes,
  maxAllowed,
  onSelect,
}: {
  readonly choice: SizeChoice;
  readonly squareSizes?: SquareSizesConfig;
  readonly maxAllowed: number;
  readonly onSelect: (max: number | undefined) => void;
}): ReactNode {
  const { t } = useTranslation();
  const isAll = choice === 'all';
  const selected = isChoiceSelected(choice, squareSizes);
  const label = isAll ? t('arena.terrainAllSizes') : t('arena.terrainMaxSize', { max: choice });
  return (
    <Chip
      size="small"
      label={label}
      clickable
      disabled={!isAll && choice > maxAllowed}
      color={selected ? 'primary' : 'default'}
      variant={selected ? 'filled' : 'outlined'}
      onClick={() => onSelect(isAll ? undefined : choice)}
      data-testid={`custom-size-${choice}`}
      sx={{ minHeight: 34, fontWeight: 800 }}
    />
  );
}

export function SquareSizeChips({
  squareSizes,
  maxAllowed,
  onSelect,
}: {
  readonly squareSizes?: SquareSizesConfig;
  readonly maxAllowed: number;
  readonly onSelect: (max: number | undefined) => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Stack
      direction="row"
      alignItems="center"
      justifyContent="space-between"
      flexWrap="wrap"
      gap={0.75}
    >
      <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ flexShrink: 0 }}>
        {t('arena.terrainSquareSizeLabel')}
      </Typography>
      <Stack direction="row" flexWrap="wrap" gap={0.5}>
        {SIZE_CHOICES.map((choice) => (
          <SizeChip
            key={choice}
            choice={choice}
            squareSizes={squareSizes}
            maxAllowed={maxAllowed}
            onSelect={onSelect}
          />
        ))}
      </Stack>
    </Stack>
  );
}
