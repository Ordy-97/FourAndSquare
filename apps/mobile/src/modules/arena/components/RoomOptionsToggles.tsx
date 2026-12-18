import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import GridOnOutlinedIcon from '@mui/icons-material/GridOnOutlined';
import { ARENA_GRID_SIZE_OPTIONS } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { TerrainCarousel, type TerrainSelectionValue } from '../../../shared/ui/index.js';
import {
  OptionSectionLabel,
  optionTileClass,
  TargetRow,
  TimerRow,
} from './RoomOptionsExtraRows.js';
import styles from './ArenaStyles.module.scss';

export interface RoomOptionsTogglesProps {
  readonly gridSize: 5 | 6 | 8;
  readonly turnSeconds: 10 | 15 | 20;
  readonly targetScore: 0 | 3 | 5 | 10;
  readonly terrain?: TerrainSelectionValue;
  readonly allowCustom?: boolean;
  readonly onTerrainChange?: (next: TerrainSelectionValue) => void;
  readonly onGridChange: (v: 5 | 6 | 8) => void;
  readonly onTimerChange: (v: 10 | 15 | 20) => void;
  readonly onTargetChange: (v: 0 | 3 | 5 | 10) => void;
}

const GRID_HINTS: Readonly<Record<5 | 6 | 8, string>> = {
  5: 'arena.gridFastHint',
  6: 'arena.gridStandardHint',
  8: 'arena.gridTacticalHint',
};
const PREVIEW_DOTS: Readonly<Record<5 | 6 | 8, number>> = { 5: 3, 6: 4, 8: 5 };

function MiniDotGridPreview({
  sz,
  active,
}: {
  readonly sz: 5 | 6 | 8;
  readonly active: boolean;
}): ReactNode {
  const count = PREVIEW_DOTS[sz];
  const dotCls = active ? `${styles.miniGridDot} ${styles.miniGridDotActive}` : styles.miniGridDot;
  return (
    <Box
      aria-hidden
      className={styles.miniGridPreview}
      sx={{ gridTemplateColumns: `repeat(${count}, 4px)` }}
    >
      {Array.from({ length: count * count }, (_, idx) => (
        <span key={idx} className={dotCls} />
      ))}
    </Box>
  );
}

function GridOptionButton({
  sz,
  active,
  onClick,
}: {
  readonly sz: 5 | 6 | 8;
  readonly active: boolean;
  readonly onClick: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      component="button"
      type="button"
      aria-pressed={active}
      data-testid={`arena-grid-${sz}`}
      onClick={onClick}
      className={optionTileClass(active)}
    >
      <MiniDotGridPreview sz={sz} active={active} />
      <Typography variant="subtitle2" sx={{ fontWeight: 900, lineHeight: 1.1 }}>
        {sz}×{sz}
      </Typography>
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ fontSize: '0.68rem', fontWeight: 700 }}
      >
        {t(GRID_HINTS[sz])}
      </Typography>
    </Box>
  );
}

export function RoomOptionsToggles(props: RoomOptionsTogglesProps): ReactNode {
  const { t } = useTranslation();
  const useCarousel = isFeatureEnabled('onlineTerrains') && props.terrain && props.onTerrainChange;
  const legacySizes = ARENA_GRID_SIZE_OPTIONS.filter((sz): sz is 5 | 6 | 8 => sz !== 9);
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
      <Box className={styles.optionTray}>
        <OptionSectionLabel
          icon={<GridOnOutlinedIcon fontSize="small" color="primary" />}
          text={t(useCarousel ? 'arena.terrainCarouselLabel' : 'arena.gridSizeLabel')}
        />
        {useCarousel && props.terrain && props.onTerrainChange ? (
          <TerrainCarousel
            allowCustom={Boolean(props.allowCustom)}
            value={props.terrain}
            onChange={props.onTerrainChange}
          />
        ) : (
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1 }}>
            {legacySizes.map((sz) => (
              <GridOptionButton
                key={sz}
                sz={sz}
                active={props.gridSize === sz}
                onClick={() => props.onGridChange(sz)}
              />
            ))}
          </Box>
        )}
      </Box>
      <TimerRow value={props.turnSeconds} onChange={props.onTimerChange} />
      <TargetRow value={props.targetScore} onChange={props.onTargetChange} />
    </Box>
  );
}
