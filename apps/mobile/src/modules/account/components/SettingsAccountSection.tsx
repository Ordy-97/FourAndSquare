import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { useAccountStore } from '../store/accountStore.js';
import { AccountConfirmDialog } from './AccountConfirmDialog.js';
import {
  AccountActionRow,
  AccountLastSyncRow,
  AccountStatusIcon,
  resolveAccountStatusLabel,
} from './SettingsAccountParts.js';

type ConfirmMode = 'existing' | 'signOut' | null;

function AccountConfirmSection({
  confirmMode,
  onClose,
}: {
  readonly confirmMode: ConfirmMode;
  readonly onClose: () => void;
}): ReactNode {
  const { t } = useTranslation();
  const signInExistingGoogle = useAccountStore((s) => s.signInExistingGoogle);
  const signOutAndReset = useAccountStore((s) => s.signOutAndReset);
  const isSignOut = confirmMode === 'signOut';
  return (
    <AccountConfirmDialog
      open={confirmMode !== null}
      title={t(isSignOut ? 'account.confirm.signOutTitle' : 'account.confirm.existingTitle')}
      body={t(isSignOut ? 'account.confirm.signOutBody' : 'account.confirm.existingBody')}
      confirmLabel={t(isSignOut ? 'account.confirm.signOutCta' : 'account.confirm.existingCta')}
      cancelLabel={t('account.confirm.cancel')}
      destructive={isSignOut}
      onCancel={onClose}
      onConfirm={() => {
        onClose();
        if (isSignOut) void signOutAndReset();
        else if (confirmMode === 'existing') void signInExistingGoogle();
      }}
    />
  );
}

export function SettingsAccountSection(): ReactNode {
  const { t } = useTranslation();
  const status = useAccountStore((s) => s.status);
  const session = useAccountStore((s) => s.session);
  const lastSyncedAt = useAccountStore((s) => s.localState.lastSyncedAt);
  const syncing = useAccountStore((s) => s.syncing);
  const [confirmMode, setConfirmMode] = useState<ConfirmMode>(null);

  if (!isFeatureEnabled('account')) return null;

  return (
    <Paper sx={{ p: 2, mb: 2 }} data-testid="settings-account-section">
      <Stack spacing={1.5}>
        <Stack direction="row" spacing={1} alignItems="center">
          <AccountStatusIcon status={status} />
          <Typography variant="subtitle1" fontWeight={700}>
            {t('account.title')}
          </Typography>
        </Stack>
        <Typography variant="body2" color="text.secondary">
          {resolveAccountStatusLabel(status, session, t)}
        </Typography>
        <AccountLastSyncRow lastSyncedAt={lastSyncedAt} />
        <AccountActionRow
          isLinked={status === 'linked'}
          syncing={syncing}
          onLinkGoogle={() => void useAccountStore.getState().linkWithGoogle()}
          onExistingAccount={() => setConfirmMode('existing')}
          onSyncNow={() => void useAccountStore.getState().syncNow()}
          onSignOut={() => setConfirmMode('signOut')}
        />
      </Stack>
      <AccountConfirmSection confirmMode={confirmMode} onClose={() => setConfirmMode(null)} />
    </Paper>
  );
}
