import type { ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import { useTranslation } from 'react-i18next';
import type { UsePushNotificationsResult } from '../../../hooks/usePushNotifications.js';
import { REMINDER_HOUR_OPTIONS } from '../../notifications/index.js';
import { SETTINGS_ACTION_BTN_SX } from './settingsLayoutSx.js';

function SubscribedControls({
  loading,
  onUnsubscribe,
}: {
  readonly loading: boolean;
  readonly onUnsubscribe: () => void;
}): ReactNode {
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

interface NotificationStatusProps {
  readonly isSupported: boolean;
  readonly isSubscribed: boolean;
  readonly loading: boolean;
  readonly onRequest: () => void;
  readonly onUnsubscribe: () => void;
}

export function NotificationStatusControl(p: NotificationStatusProps): ReactNode {
  const { t } = useTranslation();
  if (!p.isSupported) {
    return (
      <Typography variant="caption" color="text.disabled">
        {t('settings.notifications.unsupported')}
      </Typography>
    );
  }
  if (p.isSubscribed)
    return <SubscribedControls loading={p.loading} onUnsubscribe={p.onUnsubscribe} />;
  return (
    <Button
      variant="outlined"
      color="primary"
      size="small"
      startIcon={<NotificationsActiveIcon />}
      onClick={p.onRequest}
      disabled={p.loading}
      data-testid="enable-push-notifications-btn"
      sx={SETTINGS_ACTION_BTN_SX}
    >
      {t('settings.notifications.enableBtn')}
    </Button>
  );
}

export function ReminderHourRow({
  hour,
  onSelect,
}: {
  readonly hour: number;
  readonly onSelect: (h: number) => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
        {t('settings.notifications.reminderTimeLabel')}
      </Typography>
      <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
        {REMINDER_HOUR_OPTIONS.map((opt) => (
          <Chip
            key={opt}
            size="small"
            clickable
            label={t('settings.notifications.reminderTimeOption', { hour: opt })}
            color={hour === opt ? 'primary' : 'default'}
            variant={hour === opt ? 'filled' : 'outlined'}
            data-testid={`reminder-hour-${opt}`}
            onClick={() => onSelect(opt)}
            sx={{ fontWeight: 800 }}
          />
        ))}
      </Box>
    </Box>
  );
}

export function NotificationAlerts({ push }: { readonly push: UsePushNotificationsResult }) {
  const { t } = useTranslation();
  return (
    <>
      {push.needsIosInstall && (
        <Alert severity="info" sx={{ py: 0.5 }}>
          {t('settings.notifications.iosInstallHint')}
        </Alert>
      )}
      {push.permission === 'denied' && !push.isSubscribed && (
        <Typography variant="caption" color="error" sx={{ width: '100%' }}>
          {t('settings.notifications.denied')}
        </Typography>
      )}
      {push.errorReason && (
        <Alert severity="warning" sx={{ py: 0.5 }}>
          {t(`settings.notifications.errors.${push.errorReason}`)}
          {push.errorReason === 'subscribe_failed' && push.errorDetail ? (
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: 'block', mt: 0.25, opacity: 0.85, wordBreak: 'break-word' }}
              data-testid="push-error-detail"
            >
              {push.errorDetail}
            </Typography>
          ) : null}
        </Alert>
      )}
    </>
  );
}
