import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import PersonAddOutlinedIcon from '@mui/icons-material/PersonAddOutlined';
import { useTranslation } from 'react-i18next';
import { InviteFriendButton } from '../../../features/invite/index.js';
import { SettingsSectionFrame } from './SettingsSectionFrame.js';
import { SETTINGS_ACTION_BTN_SX, SETTINGS_TITLE_SX } from './settingsLayoutSx.js';

export function SettingsInviteSection({
  plain = false,
}: {
  readonly plain?: boolean;
} = {}): ReactNode {
  const { t } = useTranslation();

  return (
    <SettingsSectionFrame plain={plain} stack testId="settings-invite-section">
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
          <PersonAddOutlinedIcon color="primary" fontSize="small" />
          <Typography variant="subtitle1" sx={SETTINGS_TITLE_SX} noWrap>
            {t('invite.settingsTitle')}
          </Typography>
        </Box>
        <InviteFriendButton
          context="settings"
          testId="settings-invite-friend-btn"
          sx={{ ...SETTINGS_ACTION_BTN_SX, flexShrink: 0 }}
        />
      </Box>
    </SettingsSectionFrame>
  );
}
