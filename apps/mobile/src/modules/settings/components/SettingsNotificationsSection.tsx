import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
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
import { SettingsSectionFrame } from './SettingsSectionFrame.js';
import { SETTINGS_DESC_SX, SETTINGS_TITLE_SX } from './settingsLayoutSx.js';

export function SettingsNotificationsSection({
  plain = false,
}: {
  readonly plain?: boolean;
} = {}): ReactNode {
  const { t } = useTranslation();
  const push = usePushNotifications();
  const hour = push.preferredHour ?? DEFAULT_REMINDER_HOUR;
  return (
    <SettingsSectionFrame plain={plain} stack testId="settings-notifications-section">
      <Typography variant="subtitle1" sx={SETTINGS_TITLE_SX}>
        {t('settings.notifications.title')}
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={SETTINGS_DESC_SX}>
        {t('settings.notifications.desc', { hour })}
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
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
    </SettingsSectionFrame>
  );
}
