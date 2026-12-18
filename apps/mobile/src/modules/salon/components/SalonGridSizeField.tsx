import { PRESET_TERRAIN_IDS, type OnlineTerrainId } from '@fourandsquare/game-core';
import Box from '@mui/material/Box';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { TerrainCarousel, type TerrainSelectionValue } from '../../../shared/ui/index.js';
import { SALON_GRID_SIZE_OPTIONS, type SalonConfig } from '../model/index.js';

interface SalonGridSizeFieldProps {
  readonly value: number;
  readonly onChange: (size: number) => void;
  readonly draft?: SalonConfig;
  readonly onUpdateConfig?: (updater: (prev: SalonConfig) => SalonConfig) => void;
}

function inferTerrainId(rows: number, cols: number): OnlineTerrainId {
  if (rows !== cols) return 'custom';
  if (rows === 8) return 'grand';
  if (rows === 9) return 'geant';
  return 'custom';
}

function resolveVisibleTerrainId(
  rawId: OnlineTerrainId | undefined,
  rows: number,
  cols: number,
): OnlineTerrainId {
  if (rawId === 'custom') return 'custom';
  if (rawId && (PRESET_TERRAIN_IDS as readonly string[]).includes(rawId)) return rawId;
  return inferTerrainId(rows, cols);
}

function resolveSalonTerrainValue(
  draft: SalonConfig | undefined,
  value: number,
): TerrainSelectionValue {
  const gridRows = draft?.gridRows ?? value;
  const gridCols = draft?.gridCols ?? value;
  const terrainId = resolveVisibleTerrainId(draft?.terrainId, gridRows, gridCols);
  return {
    terrainId,
    gridRows,
    gridCols,
    ...(draft?.squareSizes ? { squareSizes: draft.squareSizes } : {}),
  };
}

function applyTerrainToConfig(tVal: TerrainSelectionValue): (prev: SalonConfig) => SalonConfig {
  return (prev) => ({
    ...prev,
    gridSize: tVal.gridRows,
    terrainId: tVal.terrainId,
    gridRows: tVal.gridRows,
    gridCols: tVal.gridCols,
    squareSizes: tVal.squareSizes,
  });
}

function LegacyGridButtons({
  value,
  onChange,
}: {
  readonly value: number;
  readonly onChange: (s: number) => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box>
      <Typography variant="caption" sx={{ fontWeight: 700, mb: 0.75, display: 'block' }}>
        {t('lounge.gridSize')}
      </Typography>
      <ToggleButtonGroup
        exclusive
        size="small"
        fullWidth
        value={value}
        onChange={(_, val: number | null) => {
          if (val) onChange(val);
        }}
      >
        {SALON_GRID_SIZE_OPTIONS.map((size) => (
          <ToggleButton key={size} value={size} sx={{ py: 0.5 }}>
            {t('lounge.gridSizeLabel', { size })}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </Box>
  );
}

export function SalonGridSizeField({
  value,
  onChange,
  draft,
  onUpdateConfig,
}: SalonGridSizeFieldProps): ReactNode {
  const { t } = useTranslation();
  if (!isFeatureEnabled('onlineTerrains') || !onUpdateConfig) {
    return <LegacyGridButtons value={value} onChange={onChange} />;
  }
  return (
    <Box>
      <Typography variant="caption" sx={{ fontWeight: 700, mb: 0.75, display: 'block' }}>
        {t('arena.terrainCarouselLabel')}
      </Typography>
      <TerrainCarousel
        allowCustom
        persistSelection={false}
        value={resolveSalonTerrainValue(draft, value)}
        onChange={(next) => onUpdateConfig(applyTerrainToConfig(next))}
      />
    </Box>
  );
}
