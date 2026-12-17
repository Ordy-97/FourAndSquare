import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import SwipeableDrawer from '@mui/material/SwipeableDrawer';
import Typography from '@mui/material/Typography';
import AccountBalance from '@mui/icons-material/AccountBalance';
import EmojiEvents from '@mui/icons-material/EmojiEvents';
import LocalFireDepartment from '@mui/icons-material/LocalFireDepartment';
import MonetizationOn from '@mui/icons-material/MonetizationOn';
import ShieldOutlined from '@mui/icons-material/ShieldOutlined';
import VerifiedUser from '@mui/icons-material/VerifiedUser';
import { ACCOUNT_ANONYMOUS_ENABLED } from '../config/accountConfig.js';
import type { AccountReminderTrigger } from '../model/types.js';
import { useAccountStore } from '../store/accountStore.js';
import styles from './AccountReminderSheet.module.scss';

const DRAWER_PAPER_SX = {
  maxWidth: { xs: '100%', sm: 440 },
  mx: 'auto',
  borderTopLeftRadius: 20,
  borderTopRightRadius: 20,
  p: 3,
} as const;

function TriggerBadgeIcon({ trigger }: { readonly trigger: AccountReminderTrigger }): ReactNode {
  switch (trigger) {
    case 'chapter1':
      return <AccountBalance fontSize="small" color="primary" />;
    case 'streak7':
      return <LocalFireDepartment fontSize="small" color="warning" />;
    case 'leaguePromotion':
      return <EmojiEvents fontSize="small" color="secondary" />;
    case 'arenaOpen':
      return <MonetizationOn fontSize="small" color="warning" />;
  }
}

function ShieldGraphic({
  trigger,
  shieldJustLinked,
}: {
  readonly trigger: AccountReminderTrigger;
  readonly shieldJustLinked: boolean;
}): ReactNode {
  return (
    <Box className={`${styles.shieldContainer} ${shieldJustLinked ? styles.shieldClosed : ''}`}>
      {shieldJustLinked ? (
        <VerifiedUser color="success" sx={{ fontSize: 42 }} data-testid="account-shield-locked" />
      ) : (
        <ShieldOutlined color="primary" sx={{ fontSize: 42 }} data-testid="account-shield-open" />
      )}
      <Box className={styles.triggerBadge}>
        <TriggerBadgeIcon trigger={trigger} />
      </Box>
    </Box>
  );
}

function ReminderButtons({
  shieldJustLinked,
  onDismiss,
  onLink,
}: {
  readonly shieldJustLinked: boolean;
  readonly onDismiss: () => void;
  readonly onLink: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Stack direction="row" spacing={1.5} width="100%" pt={1}>
      <Button
        variant="outlined"
        fullWidth
        onClick={onDismiss}
        disabled={shieldJustLinked}
        data-testid="account-reminder-dismiss"
      >
        {t('account.later')}
      </Button>
      <Button
        variant="contained"
        fullWidth
        onClick={onLink}
        disabled={shieldJustLinked}
        data-testid="account-reminder-link"
      >
        {ACCOUNT_ANONYMOUS_ENABLED ? t('account.linkGoogle') : t('account.signInWithGoogle')}
      </Button>
    </Stack>
  );
}

function ReminderShieldBody({
  trigger,
  shieldJustLinked,
  onDismiss,
  onLink,
}: {
  readonly trigger: AccountReminderTrigger;
  readonly shieldJustLinked: boolean;
  readonly onDismiss: () => void;
  readonly onLink: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Stack spacing={2} alignItems="center" textAlign="center">
      <ShieldGraphic trigger={trigger} shieldJustLinked={shieldJustLinked} />
      <Typography variant="h6" fontWeight={700}>
        {shieldJustLinked ? t('account.prompts.linkedShield') : t('account.prompts.title')}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {t(`account.prompts.${trigger}`)}
      </Typography>
      <ReminderButtons shieldJustLinked={shieldJustLinked} onDismiss={onDismiss} onLink={onLink} />
    </Stack>
  );
}

export function AccountReminderSheet(): ReactNode {
  const activeReminder = useAccountStore((s) => s.activeReminder);
  const shieldJustLinked = useAccountStore((s) => s.shieldJustLinked);
  const linkWithGoogle = useAccountStore((s) => s.linkWithGoogle);
  const dismissReminder = useAccountStore((s) => s.dismissReminder);
  if (!activeReminder) return null;

  return (
    <SwipeableDrawer
      anchor="bottom"
      open
      onOpen={() => {}}
      onClose={() => void dismissReminder()}
      disableSwipeToOpen
      PaperProps={{ sx: DRAWER_PAPER_SX }}
      data-testid="account-reminder-sheet"
    >
      <ReminderShieldBody
        trigger={activeReminder}
        shieldJustLinked={shieldJustLinked}
        onDismiss={() => void dismissReminder()}
        onLink={() => void linkWithGoogle()}
      />
    </SwipeableDrawer>
  );
}
