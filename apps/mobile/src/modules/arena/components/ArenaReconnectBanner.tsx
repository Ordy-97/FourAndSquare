import type { ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import { useTranslation } from 'react-i18next';

export interface ArenaReconnectBannerProps {
  readonly isOnline: boolean;
  readonly connectionStatus: 'connected' | 'reconnecting' | 'disconnected';
  readonly disconnectRemainingSeconds: number | null;
}

export function ArenaReconnectBanner({
  isOnline,
  connectionStatus,
  disconnectRemainingSeconds,
}: ArenaReconnectBannerProps): ReactNode {
  const { t } = useTranslation();

  if (!isOnline || connectionStatus !== 'connected') {
    return (
      <Box sx={{ px: 1, pb: 0.5 }}>
        <Alert severity="warning" data-testid="arena-local-offline-banner">
          {t('arena.localOfflineBanner')}
        </Alert>
      </Box>
    );
  }

  if (disconnectRemainingSeconds !== null) {
    return (
      <Box sx={{ px: 1, pb: 0.5 }}>
        <Alert severity="info" data-testid="arena-opponent-reconnect-banner">
          {t('arena.reconnectBanner', { seconds: disconnectRemainingSeconds })}
        </Alert>
      </Box>
    );
  }

  return null;
}
