import { useEffect, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import PrivacyTipOutlinedIcon from '@mui/icons-material/PrivacyTipOutlined';
import { useTranslation } from 'react-i18next';
import { InviteFriendButton } from '../../../features/invite/index.js';
import { useAccountStore } from '../../account/index.js';
import { SettingsFeedbackEntry } from '../../feedback/index.js';
import { APP_VERSION, SUPPORT_EMAIL } from '../../../shared/config/index.js';
import {
  buildDeleteDataMailto,
  getSyncDeleteDataIdentity,
  loadDeleteDataIdentity,
  resolvePrivacyPolicyHref,
  type DeleteDataIdentity,
} from '../services/deleteDataMailto.js';

function useDeleteDataMailtoHref(): string {
  const { t } = useTranslation();
  const session = useAccountStore((s) => s.session);
  const [identity, setIdentity] = useState<DeleteDataIdentity>(() => getSyncDeleteDataIdentity());

  useEffect(() => {
    let cancelled = false;
    void loadDeleteDataIdentity().then((loaded) => {
      if (!cancelled) setIdentity(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const fallback = t('settings.about.notAvailable');
  const baseBody = t('settings.about.deleteDataBody', {
    deviceId: identity.deviceId ?? fallback,
    playerId: identity.playerId ?? fallback,
    pseudo: identity.pseudo ?? fallback,
  });
  const accountId = session && !session.isAnonymous ? session.userId : null;
  const body = accountId
    ? `${baseBody}\n${t('settings.about.deleteDataAccountLine', { accountId })}`
    : baseBody;

  return buildDeleteDataMailto({
    email: SUPPORT_EMAIL,
    subject: t('settings.about.deleteDataSubject'),
    body,
  });
}

function SettingsPrivacyAndDeleteLinks(): ReactNode {
  const { t, i18n } = useTranslation();
  const deleteDataHref = useDeleteDataMailtoHref();
  const privacyHref = resolvePrivacyPolicyHref(i18n.language);

  return (
    <>
      <Button
        component="a"
        href={privacyHref}
        target="_blank"
        rel="noopener noreferrer"
        variant="text"
        size="small"
        startIcon={<PrivacyTipOutlinedIcon fontSize="small" />}
        data-testid="settings-privacy-link"
        sx={{ minHeight: 44 }}
      >
        {t('settings.about.privacyLink')}
      </Button>
      <Button
        component="a"
        href={deleteDataHref}
        variant="text"
        color="error"
        size="small"
        startIcon={<DeleteOutlineIcon fontSize="small" />}
        data-testid="settings-delete-data-link"
        sx={{ minHeight: 44 }}
      >
        {t('settings.about.deleteDataLink')}
      </Button>
    </>
  );
}

const ABOUT_BOX_SX = {
  textAlign: 'center',
  py: 1,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 0.75,
} as const;

const ABOUT_LINKS_ROW_SX = {
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'center',
  alignItems: 'center',
  gap: 0.5,
} as const;

export function SettingsAboutSection(): ReactNode {
  const { t } = useTranslation();

  return (
    <Box sx={ABOUT_BOX_SX}>
      <Box sx={ABOUT_LINKS_ROW_SX}>
        <InviteFriendButton context="settings" testId="settings-invite-friend-btn" />
        <SettingsFeedbackEntry />
      </Box>
      <Box sx={ABOUT_LINKS_ROW_SX}>
        <SettingsPrivacyAndDeleteLinks />
      </Box>
      <Typography variant="caption" color="text.secondary">
        {t('settings.about.versionValue', { version: APP_VERSION })}
      </Typography>
    </Box>
  );
}
