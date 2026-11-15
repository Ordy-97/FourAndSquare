import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import { useTranslation } from 'react-i18next';
import { usePushNotifications } from '../../../hooks/usePushNotifications.js';
import { DevPushTestButton } from './DevPushTestButton.js';

interface SubscribedControlProps {
  readonly loading: boolean;
  readonly onUnsubscribe: () => void;
}

function SubscribedControl({ loading, onUnsubscribe }: SubscribedControlProps): ReactNode {
  const { t } = useTranslation();
  return (
    <>
      <Chip
        icon={<CheckCircleOutlineIcon color="success" />}
        label={t('settings.notifications.enabledBadge')}
        color="success"
        variant="outlined"
        size="small"
      />
      <Button
        variant="text"
        color="inherit"
        size="small"
        onClick={onUnsubscribe}
        disabled={loading}
        sx={{ fontSize: '0.8rem', textTransform: 'none' }}
      >
        {t('settings.notifications.disableBtn')}
      </Button>
    </>
  );
}

interface StatusControlProps {
  readonly isSupported: boolean;
  readonly isSubscribed: boolean;
  readonly loading: boolean;
  readonly onRequest: () => void;
  readonly onUnsubscribe: () => void;
}

function NotificationStatusControl({
  isSupported,
  isSubscribed,
  loading,
  onRequest,
  onUnsubscribe,
}: StatusControlProps): ReactNode {
  const { t } = useTranslation();
  if (!isSupported) {
    return (
      <Typography variant="caption" color="text.disabled">
        {t('settings.notifications.unsupported')}
      </Typography>
    );
  }
  if (isSubscribed) {
    return <SubscribedControl loading={loading} onUnsubscribe={onUnsubscribe} />;
  }
  return (
    <Button
      variant="outlined"
      color="primary"
      size="small"
      startIcon={<NotificationsActiveIcon />}
      onClick={onRequest}
      disabled={loading}
      data-testid="enable-push-notifications-btn"
    >
      {t('settings.notifications.enableBtn')}
    </Button>
  );
}

export function SettingsNotificationsSection(): ReactNode {
  const { t } = useTranslation();
  const { isSupported, isSubscribed, permission, loading, requestPermission, unsubscribe } =
    usePushNotifications();

  return (
    <Card variant="outlined" data-testid="settings-notifications-section">
      <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, p: 2 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
          {t('settings.notifications.title')}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {t('settings.notifications.desc')}
        </Typography>
        <Box sx={{ pt: 0.5, display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
          <NotificationStatusControl
            isSupported={isSupported}
            isSubscribed={isSubscribed}
            loading={loading}
            onRequest={() => void requestPermission()}
            onUnsubscribe={() => void unsubscribe()}
          />
          {permission === 'denied' && !isSubscribed && (
            <Typography variant="caption" color="error" sx={{ width: '100%', mt: 0.5 }}>
              {t('settings.notifications.denied')}
            </Typography>
          )}
        </Box>
        <DevPushTestButton />
      </CardContent>
    </Card>
  );
}
