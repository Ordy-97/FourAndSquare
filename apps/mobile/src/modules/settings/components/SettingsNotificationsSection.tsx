import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { usePushNotifications } from '../../../hooks/usePushNotifications.js';
import { DEFAULT_REMINDER_HOUR } from '../../notifications/index.js';
import { DevPushTestButton } from './DevPushTestButton.js';
import {
  NotificationAlerts,
  NotificationStatusControl,
  ReminderHourRow,
} from './SettingsNotificationParts.js';

export function SettingsNotificationsSection(): ReactNode {
  const { t } = useTranslation();
  const push = usePushNotifications();
  const hour = push.preferredHour ?? DEFAULT_REMINDER_HOUR;
  return (
    <Card variant="outlined" data-testid="settings-notifications-section">
      <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, p: 2 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
          {t('settings.notifications.title')}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {t('settings.notifications.desc', { hour })}
        </Typography>
        <Box sx={{ pt: 0.5, display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
          <NotificationStatusControl
            isSupported={push.isSupported}
            isSubscribed={push.isSubscribed}
            loading={push.loading}
            onRequest={() => void push.requestPermission()}
            onUnsubscribe={() => void push.unsubscribe()}
          />
        </Box>
        <NotificationAlerts push={push} />
        {push.isSupported && (
          <ReminderHourRow hour={hour} onSelect={(h) => void push.updatePreferredHour(h)} />
        )}
        <DevPushTestButton />
      </CardContent>
    </Card>
  );
}
