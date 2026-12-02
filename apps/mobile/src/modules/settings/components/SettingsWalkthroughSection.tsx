import { useState, type ReactNode } from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';
import RestartAltOutlinedIcon from '@mui/icons-material/RestartAltOutlined';
import HelpOutlineOutlinedIcon from '@mui/icons-material/HelpOutlineOutlined';
import { useTranslation } from 'react-i18next';
import { resetTourStorage } from '../../../shared/tour/index.js';
import { resetTutorialData } from '../../../shared/tutorial/index.js';
import {
  SETTINGS_ACTION_BTN_SX,
  SETTINGS_CARD_STACK_SX,
  SETTINGS_CARD_SX,
  SETTINGS_DESC_SX,
  SETTINGS_TITLE_SX,
} from './settingsLayoutSx.js';

async function executeWalkthroughReset(): Promise<void> {
  await resetTourStorage();
  await resetTutorialData();
  try {
    window.localStorage.removeItem('pwa_install_dismissed');
  } catch {
    // Ignore storage errors
  }
}

export function SettingsWalkthroughSection(): ReactNode {
  const { t } = useTranslation();
  const [isResetDone, setIsResetDone] = useState(false);

  const handleReset = async () => {
    await executeWalkthroughReset();
    setIsResetDone(true);
    setTimeout(() => setIsResetDone(false), 3000);
  };

  return (
    <Card variant="outlined" sx={SETTINGS_CARD_SX}>
      <CardContent sx={SETTINGS_CARD_STACK_SX}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <HelpOutlineOutlinedIcon color="primary" fontSize="small" />
          <Typography variant="subtitle1" sx={SETTINGS_TITLE_SX}>
            {t('settings.walkthrough.title')}
          </Typography>
        </Box>
        <Typography variant="caption" color="text.secondary" sx={SETTINGS_DESC_SX}>
          {t('settings.walkthrough.resetDesc')}
        </Typography>
        <Button
          variant="outlined"
          color="primary"
          size="small"
          startIcon={<RestartAltOutlinedIcon />}
          onClick={() => void handleReset()}
          data-testid="settings-reset-tour-button"
          sx={SETTINGS_ACTION_BTN_SX}
        >
          {t('settings.walkthrough.resetBtn')}
        </Button>
        {isResetDone && (
          <Alert severity="success" sx={{ py: 0.5 }} data-testid="settings-reset-success-alert">
            {t('settings.walkthrough.resetSuccess')}
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
