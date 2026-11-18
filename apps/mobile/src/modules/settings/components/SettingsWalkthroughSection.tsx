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
    <Card variant="outlined" sx={{ borderRadius: 2 }}>
      <CardContent sx={{ p: { xs: 1.5, sm: 2 }, '&:last-child': { pb: 2 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
          <HelpOutlineOutlinedIcon color="primary" fontSize="small" />
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            {t('settings.walkthrough.title')}
          </Typography>
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {t('settings.walkthrough.resetDesc')}
        </Typography>
        <Button
          variant="outlined"
          color="primary"
          startIcon={<RestartAltOutlinedIcon />}
          onClick={() => void handleReset()}
          data-testid="settings-reset-tour-button"
          fullWidth
        >
          {t('settings.walkthrough.resetBtn')}
        </Button>
        {isResetDone && (
          <Alert severity="success" sx={{ mt: 1.5 }} data-testid="settings-reset-success-alert">
            {t('settings.walkthrough.resetSuccess')}
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
