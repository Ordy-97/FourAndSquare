import TuneRoundedIcon from '@mui/icons-material/TuneRounded';
import { ButtonBase, Chip, Stack, Typography } from '@mui/material';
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

function CardFooterMeta({
  terrainId,
  minSquareSize,
  indicativeMinutes,
}: {
  readonly terrainId: OnlineTerrainId;
  readonly minSquareSize: number;
  readonly indicativeMinutes?: number;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Stack direction="row" spacing={0.5} alignItems="center" justifyContent="center">
      {minSquareSize > 1 && (
        <Chip
          size="small"
          color="primary"
          label={t('arena.terrainMinSize', { min: minSquareSize })}
          sx={{ height: 18, fontSize: '0.625rem', fontWeight: 700 }}
        />
      )}
      {terrainId === 'custom' ? (
        <TuneRoundedIcon fontSize="inherit" color="action" />
      ) : (
        indicativeMinutes !== undefined && (
          <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.675rem' }}>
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
      <TerrainMiniGrid rows={props.rows} cols={props.cols} minSquareSize={props.minSquareSize} />
      <Stack spacing={0.25} alignItems="center" sx={{ width: '100%' }}>
        <Typography variant="caption" fontWeight={800} noWrap>
          {t(getTerrainLabelKey(props.terrainId))}
        </Typography>
        <Typography variant="caption" color="text.secondary" fontWeight={700}>
          {`${props.rows}×${props.cols}`}
        </Typography>
        <CardFooterMeta
          terrainId={props.terrainId}
          minSquareSize={props.minSquareSize}
          indicativeMinutes={props.indicativeMinutes}
        />
      </Stack>
    </ButtonBase>
  );
}
