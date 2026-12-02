import type { ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined';
import LocalFireDepartmentOutlinedIcon from '@mui/icons-material/LocalFireDepartmentOutlined';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import ToggleOnOutlinedIcon from '@mui/icons-material/ToggleOnOutlined';
import { GameModal } from '@fourandsquare/ui';
import { useTranslation } from 'react-i18next';
import type { PushErrorReason } from '../model/index.js';

export interface PushNotificationPromptModalProps {
  readonly open: boolean;
  readonly preferredHour: number;
  readonly loading: boolean;
  readonly errorReason: PushErrorReason | null;
  readonly onAccept: () => void;
  readonly onDismiss: () => void;
}

const HEADER_BADGE_SX = {
  width: 64,
  height: 64,
  mx: 'auto',
  borderRadius: '50%',
  bgcolor: 'primary.main',
  color: 'primary.contrastText',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
} as const;

function PromptPerkList({ hour }: { readonly hour: number }): ReactNode {
  const { t } = useTranslation();
  const perks = [
    { Icon: AccessTimeOutlinedIcon, text: t('settings.notifications.prompt.perkTime', { hour }) },
    { Icon: LocalFireDepartmentOutlinedIcon, text: t('settings.notifications.prompt.perkSmart') },
    { Icon: ToggleOnOutlinedIcon, text: t('settings.notifications.prompt.perkControl') },
  ];
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, my: 1.75 }}>
      {perks.map(({ Icon, text }) => (
        <Box key={text} sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <Icon color="primary" fontSize="small" />
          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
            {text}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}

interface PromptActionsProps {
  readonly loading: boolean;
  readonly errorReason: PushErrorReason | null;
  readonly onAccept: () => void;
  readonly onDismiss: () => void;
}

function PromptActions({
  loading,
  errorReason,
  onAccept,
  onDismiss,
}: PromptActionsProps): ReactNode {
  const { t } = useTranslation();
  return (
    <>
      {errorReason && (
        <Alert severity="warning" sx={{ mb: 1.25 }}>
          {t(`settings.notifications.errors.${errorReason}`)}
        </Alert>
      )}
      <Button
        variant="contained"
        fullWidth
        disabled={loading}
        onClick={onAccept}
        data-testid="push-prompt-accept-btn"
        sx={{ borderRadius: '50px', minHeight: 46, fontWeight: 800 }}
      >
        {t('settings.notifications.prompt.acceptBtn')}
      </Button>
      <Button
        variant="text"
        fullWidth
        disabled={loading}
        onClick={onDismiss}
        data-testid="push-prompt-dismiss-btn"
        sx={{ color: 'text.secondary', borderRadius: '50px', minHeight: 44, mt: 0.5 }}
      >
        {t('settings.notifications.prompt.laterBtn')}
      </Button>
    </>
  );
}

export function PushNotificationPromptModal(p: PushNotificationPromptModalProps): ReactNode {
  const { t } = useTranslation();
  return (
    <GameModal
      open={p.open}
      onClose={p.onDismiss}
      variant="default"
      data-testid="push-notification-prompt-modal"
    >
      <Box sx={HEADER_BADGE_SX}>
        <NotificationsActiveIcon sx={{ fontSize: 34 }} />
      </Box>
      <Typography variant="h6" sx={{ fontWeight: 800, textAlign: 'center', mt: 1.5, mb: 0.5 }}>
        {t('settings.notifications.prompt.title')}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
        {t('settings.notifications.prompt.subtitle', { hour: p.preferredHour })}
      </Typography>
      <PromptPerkList hour={p.preferredHour} />
      <PromptActions
        loading={p.loading}
        errorReason={p.errorReason}
        onAccept={p.onAccept}
        onDismiss={p.onDismiss}
      />
    </GameModal>
  );
}
