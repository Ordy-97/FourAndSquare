import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import PersonAddOutlinedIcon from '@mui/icons-material/PersonAddOutlined';
import { useTranslation } from 'react-i18next';
import { InviteFriendButton } from '../../../features/invite/index.js';
import {
  SETTINGS_ACTION_BTN_SX,
  SETTINGS_CARD_STACK_SX,
  SETTINGS_CARD_SX,
  SETTINGS_DESC_SX,
  SETTINGS_TITLE_SX,
} from './settingsLayoutSx.js';

export function SettingsInviteSection(): ReactNode {
  const { t } = useTranslation();

  return (
    <Card variant="outlined" sx={SETTINGS_CARD_SX} data-testid="settings-invite-section">
      <CardContent sx={SETTINGS_CARD_STACK_SX}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <PersonAddOutlinedIcon color="primary" fontSize="small" />
          <Typography variant="subtitle1" sx={SETTINGS_TITLE_SX}>
            {t('invite.settingsTitle')}
          </Typography>
        </Box>
        <Typography variant="caption" color="text.secondary" sx={SETTINGS_DESC_SX}>
          {t('invite.settingsDesc')}
        </Typography>
        <InviteFriendButton
          context="settings"
          testId="settings-invite-friend-btn"
          sx={SETTINGS_ACTION_BTN_SX}
        />
      </CardContent>
    </Card>
  );
}
