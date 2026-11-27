import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import CloudIcon from '@mui/icons-material/Cloud';
import ExploreOutlinedIcon from '@mui/icons-material/ExploreOutlined';
import { useTranslation } from 'react-i18next';
import styles from './MapCloudHorizon.module.scss';

export interface MapCloudHorizonProps {
  readonly hiddenChaptersCount: number;
  readonly nextRevealChapterNumber: number | null;
}

function CloudSilhouetteLayer(): ReactNode {
  return (
    <Box className={styles.cloudLayer} aria-hidden="true">
      <CloudIcon className={styles.cloudLeft} sx={{ fontSize: 68 }} />
      <CloudIcon className={styles.cloudCenter} sx={{ fontSize: 104 }} />
      <CloudIcon className={styles.cloudRight} sx={{ fontSize: 72 }} />
    </Box>
  );
}

export function MapCloudHorizon({
  hiddenChaptersCount,
  nextRevealChapterNumber,
}: MapCloudHorizonProps): ReactNode {
  const { t } = useTranslation();

  if (hiddenChaptersCount <= 0) return null;

  return (
    <Box className={styles.cloudHorizon} data-testid="map-cloud-horizon">
      <CloudSilhouetteLayer />
      <Paper variant="outlined" className={styles.cloudCard}>
        <Chip
          icon={<ExploreOutlinedIcon sx={{ fontSize: 16 }} />}
          label={t('adventure.cloudHorizon.remaining', { count: hiddenChaptersCount })}
          color="primary"
          size="small"
          sx={{ fontWeight: 700, mb: 1 }}
        />
        <Typography variant="subtitle1" fontWeight={800} color="text.primary">
          {t('adventure.cloudHorizon.title')}
        </Typography>
        {nextRevealChapterNumber !== null && (
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
            {t('adventure.cloudHorizon.hint', { chapter: nextRevealChapterNumber })}
          </Typography>
        )}
      </Paper>
    </Box>
  );
}
