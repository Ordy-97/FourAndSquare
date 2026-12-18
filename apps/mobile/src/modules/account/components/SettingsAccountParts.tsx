import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import CloudDone from '@mui/icons-material/CloudDone';
import CloudOff from '@mui/icons-material/CloudOff';
import ShieldOutlined from '@mui/icons-material/ShieldOutlined';
import VerifiedUser from '@mui/icons-material/VerifiedUser';
import { ACCOUNT_ANONYMOUS_ENABLED } from '../config/accountConfig.js';
import type { AccountAuthStatus, AccountSessionSnapshot } from '../model/types.js';

export function resolveAccountStatusLabel(
  status: AccountAuthStatus,
  session: AccountSessionSnapshot | null,
  t: (key: string, opts?: Record<string, string>) => string,
): string {
  if (status === 'linked') {
    return session?.email
      ? t('account.status.linkedWithEmail', { email: session.email })
      : t('account.status.linked');
  }
  if (status === 'offline_pending') return t('account.status.offlinePending');
  if (status === 'anonymous') return t('account.status.anonymous');
  return t('account.status.signedOut');
}

export function AccountStatusIcon({ status }: { readonly status: AccountAuthStatus }): ReactNode {
  if (status === 'linked') return <VerifiedUser color="success" fontSize="small" />;
  if (status === 'offline_pending') return <CloudOff color="action" fontSize="small" />;
  return <ShieldOutlined color="primary" fontSize="small" />;
}

export function AccountLastSyncRow({
  lastSyncedAt,
}: {
  readonly lastSyncedAt: string | null;
}): ReactNode {
  const { t } = useTranslation();
  if (!lastSyncedAt) return null;
  return (
    <Stack direction="row" spacing={0.75} alignItems="center">
      <CloudDone fontSize="inherit" color="action" />
      <Typography variant="caption" color="text.secondary">
        {t('account.status.lastSync', { time: new Date(lastSyncedAt).toLocaleString() })}
      </Typography>
    </Stack>
  );
}

function UnlinkedAccountActions({
  onLinkGoogle,
  onExistingAccount,
}: {
  readonly onLinkGoogle: () => void;
  readonly onExistingAccount: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
      <Button
        variant="contained"
        size="small"
        onClick={onLinkGoogle}
        data-testid="settings-link-google"
      >
        {ACCOUNT_ANONYMOUS_ENABLED ? t('account.linkGoogle') : t('account.signInWithGoogle')}
      </Button>
      {ACCOUNT_ANONYMOUS_ENABLED && (
        <Button
          variant="outlined"
          size="small"
          onClick={onExistingAccount}
          data-testid="settings-existing-account"
        >
          {t('account.alreadyHaveAccount')}
        </Button>
      )}
    </Stack>
  );
}

function LinkedAccountActions({
  syncing,
  onSyncNow,
  onSignOut,
}: {
  readonly syncing: boolean;
  readonly onSyncNow: () => void;
  readonly onSignOut: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
      <Button
        variant="outlined"
        size="small"
        disabled={syncing}
        onClick={onSyncNow}
        data-testid="settings-account-sync"
      >
        {syncing ? t('account.status.syncing') : t('account.status.syncNow')}
      </Button>
      <Button
        variant="text"
        color="error"
        size="small"
        onClick={onSignOut}
        data-testid="settings-account-signout"
      >
        {t('account.signOut')}
      </Button>
    </Stack>
  );
}

export function AccountActionRow({
  isLinked,
  syncing,
  onLinkGoogle,
  onExistingAccount,
  onSyncNow,
  onSignOut,
}: {
  readonly isLinked: boolean;
  readonly syncing: boolean;
  readonly onLinkGoogle: () => void;
  readonly onExistingAccount: () => void;
  readonly onSyncNow: () => void;
  readonly onSignOut: () => void;
}): ReactNode {
  if (!isLinked) {
    return (
      <UnlinkedAccountActions onLinkGoogle={onLinkGoogle} onExistingAccount={onExistingAccount} />
    );
  }
  return <LinkedAccountActions syncing={syncing} onSyncNow={onSyncNow} onSignOut={onSignOut} />;
}
