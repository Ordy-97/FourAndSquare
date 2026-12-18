import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import TuneRoundedIcon from '@mui/icons-material/TuneRounded';
import { Box, ButtonBase, Stack, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import type { OnlineTerrainId } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import styles from './TerrainCarousel.module.scss';
import { TerrainMiniGrid } from './TerrainMiniGrid.js';
import { getTerrainLabelKey } from './terrainSelectionStorage.js';

interface TerrainCardProps {
  readonly terrainId: OnlineTerrainId;
  readonly rows: number;
  readonly cols: number;
  readonly minSquareSize: number;
  readonly indicativeMinutes?: number;
  readonly selected: boolean;
  readonly onSelect: () => void;
}

function CardMetaRow({
  terrainId,
  rows,
  cols,
  minSquareSize,
  indicativeMinutes,
}: {
  readonly terrainId: OnlineTerrainId;
  readonly rows: number;
  readonly cols: number;
  readonly minSquareSize: number;
  readonly indicativeMinutes?: number;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Stack direction="row" spacing={0.5} alignItems="center" justifyContent="center">
      <Typography variant="caption" sx={{ fontWeight: 900, fontSize: '0.72rem', lineHeight: 1 }}>
        {`${rows}×${cols}`}
      </Typography>
      {minSquareSize > 1 ? (
        <span className={styles.rulePill}>{t('arena.terrainMinSize', { min: minSquareSize })}</span>
      ) : terrainId === 'custom' ? (
        <TuneRoundedIcon sx={{ fontSize: 13 }} color="action" />
      ) : (
        indicativeMinutes !== undefined && (
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ fontSize: '0.65rem', fontWeight: 700 }}
          >
            {t('arena.terrainDuration', { minutes: indicativeMinutes })}
          </Typography>
        )
      )}
    </Stack>
  );
}

export function TerrainCard(props: TerrainCardProps): ReactNode {
  const { t } = useTranslation();
  return (
    <ButtonBase
      type="button"
      onClick={props.onSelect}
      aria-pressed={props.selected}
      data-testid={`terrain-card-${props.terrainId}`}
      className={`${styles.cardButton} ${props.selected ? styles.cardSelected : ''}`}
    >
      {props.selected && (
        <Box className={styles.selectedBadge} aria-hidden>
          <CheckCircleRoundedIcon sx={{ fontSize: 15 }} />
        </Box>
      )}
      <TerrainMiniGrid rows={props.rows} cols={props.cols} minSquareSize={props.minSquareSize} />
      <Stack spacing={0.25} alignItems="center" sx={{ width: '100%', minWidth: 0 }}>
        <Typography
          variant="caption"
          sx={{ fontWeight: 800, fontSize: '0.78rem', lineHeight: 1.1 }}
          noWrap
        >
          {t(getTerrainLabelKey(props.terrainId))}
        </Typography>
        <CardMetaRow
          terrainId={props.terrainId}
          rows={props.rows}
          cols={props.cols}
          minSquareSize={props.minSquareSize}
          indicativeMinutes={props.indicativeMinutes}
        />
      </Stack>
    </ButtonBase>
  );
}
