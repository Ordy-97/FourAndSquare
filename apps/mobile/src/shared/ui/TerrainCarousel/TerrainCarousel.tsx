import { ONLINE_TERRAIN_PRESETS, PRESET_TERRAIN_IDS } from '@fourandsquare/game-core';
import { Box, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { CustomTerrainControls } from './CustomTerrainControls.js';
import { TerrainCard } from './TerrainCard.js';
import styles from './TerrainCarousel.module.scss';
import {
  clampCustomSelection,
  presetToSelection,
  saveLastTerrainSelection,
  type TerrainSelectionValue,
} from './terrainSelectionStorage.js';

export interface TerrainCarouselProps {
  readonly value: TerrainSelectionValue;
  readonly onChange: (next: TerrainSelectionValue) => void;
  readonly allowCustom?: boolean;
  readonly persistSelection?: boolean;
}

function PresetCards({
  selectedId,
  onSelect,
}: {
  readonly selectedId: string;
  readonly onSelect: (next: TerrainSelectionValue) => void;
}): ReactNode {
  return PRESET_TERRAIN_IDS.map((id) => {
    const preset = ONLINE_TERRAIN_PRESETS[id];
    return (
      <TerrainCard
        key={id}
        terrainId={id}
        rows={preset.rows}
        cols={preset.cols}
        minSquareSize={preset.squareSizes?.min ?? 1}
        indicativeMinutes={preset.indicativeMinutes}
        selected={selectedId === id}
        onSelect={() => onSelect(presetToSelection(id))}
      />
    );
  });
}

function TerrainCardsList({
  value,
  allowCustom,
  onSelect,
}: {
  readonly value: TerrainSelectionValue;
  readonly allowCustom: boolean;
  readonly onSelect: (next: TerrainSelectionValue) => void;
}): ReactNode {
  return (
    <Box className={styles.carouselTrack}>
      <PresetCards selectedId={value.terrainId} onSelect={onSelect} />
      {allowCustom && (
        <TerrainCard
          terrainId="custom"
          rows={value.gridRows}
          cols={value.gridCols}
          minSquareSize={value.squareSizes?.min ?? 1}
          selected={value.terrainId === 'custom'}
          onSelect={() =>
            onSelect(clampCustomSelection(value.gridRows, value.gridCols, value.squareSizes))
          }
        />
      )}
    </Box>
  );
}

export function TerrainCarousel({
  value,
  onChange,
  allowCustom = false,
  persistSelection = true,
}: TerrainCarouselProps): ReactNode {
  const { t } = useTranslation();
  const emitChange = (next: TerrainSelectionValue) => {
    if (persistSelection) saveLastTerrainSelection(next);
    onChange(next);
  };
  return (
    <Box data-testid="terrain-carousel">
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
        {t('arena.terrainCarouselHint')}
      </Typography>
      <TerrainCardsList value={value} allowCustom={allowCustom} onSelect={emitChange} />
      {allowCustom && value.terrainId === 'custom' && (
        <CustomTerrainControls value={value} onChange={emitChange} />
      )}
    </Box>
  );
}
