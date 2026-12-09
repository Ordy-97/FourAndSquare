import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import InstallMobileIcon from '@mui/icons-material/InstallMobile';
import { useTranslation } from 'react-i18next';
import { isNativePlatform } from '../../../shared/platform/index.js';
import { usePwaInstall } from '../../../shared/pwa/index.js';
import {
  SETTINGS_ACTION_BTN_SX,
  SETTINGS_CARD_STACK_SX,
  SETTINGS_CARD_SX,
  SETTINGS_DESC_SX,
  SETTINGS_TITLE_SX,
} from './settingsLayoutSx.js';

export function SettingsPwaSection(): ReactNode {
  const { t } = useTranslation();
  const { isStandalone, promptInstall } = usePwaInstall();

  if (isNativePlatform()) return null;

  return (
    <Card variant="outlined" sx={SETTINGS_CARD_SX}>
      <CardContent sx={SETTINGS_CARD_STACK_SX}>
        <Typography variant="subtitle1" sx={SETTINGS_TITLE_SX}>
          {t('pwa.settings.title')}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={SETTINGS_DESC_SX}>
          {t('pwa.settings.installDesc')}
        </Typography>
        <Box>
          {isStandalone ? (
            <Chip
              icon={<CheckCircleOutlineIcon color="success" />}
              label={t('pwa.settings.installedBadge')}
              color="success"
              variant="outlined"
              size="small"
            />
          ) : (
            <Button
              variant="outlined"
              color="primary"
              size="small"
              startIcon={<InstallMobileIcon />}
              onClick={() => void promptInstall()}
              sx={SETTINGS_ACTION_BTN_SX}
            >
              {t('pwa.settings.installBtn')}
            </Button>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}
