import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { PLAY_STORE_URL } from '../../../shared/config/index.js';
import { isArenaRoomClientSupported } from './arenaTerrainDisplay.js';

export function TerrainUpdateBanner({
  minAppVersion,
}: {
  readonly minAppVersion?: string;
}): ReactNode {
  const { t } = useTranslation();
  if (isArenaRoomClientSupported(minAppVersion)) return null;

  return (
    <Alert severity="warning" data-testid="arena-terrain-update-alert">
      <Stack spacing={0.75} alignItems="flex-start">
        <Typography variant="subtitle2" fontWeight={800}>
          {t('arena.terrainIncompatibleTitle')}
        </Typography>
        <Typography variant="caption">
          {t('arena.terrainIncompatibleBody', { version: minAppVersion })}
        </Typography>
        <Button
          size="small"
          variant="contained"
          color="warning"
          component="a"
          href={PLAY_STORE_URL}
          target="_blank"
          rel="noopener noreferrer"
          sx={{ minHeight: 40, fontWeight: 800 }}
        >
          {t('arena.terrainIncompatibleAction')}
        </Button>
      </Stack>
    </Alert>
  );
}
