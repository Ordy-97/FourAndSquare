import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import PrivacyTipOutlinedIcon from '@mui/icons-material/PrivacyTipOutlined';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { SettingsFeedbackEntry } from '../../feedback/index.js';
import { APP_VERSION } from '../../../shared/config/index.js';

export function SettingsAboutSection(): ReactNode {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        textAlign: 'center',
        py: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 0.75,
      }}
    >
      <SettingsFeedbackEntry />
      <Button
        variant="text"
        size="small"
        startIcon={<PrivacyTipOutlinedIcon fontSize="small" />}
        onClick={() => void navigate('/privacy')}
        data-testid="settings-privacy-link"
        sx={{ minHeight: 44 }}
      >
        {t('settings.about.privacyLink')}
      </Button>
      <Typography variant="body2" color="text.secondary">
        {t('settings.about.versionValue', { version: APP_VERSION })}
      </Typography>
      <Typography variant="caption" color="text.disabled">
        {t('settings.about.license')}
      </Typography>
    </Box>
  );
}
