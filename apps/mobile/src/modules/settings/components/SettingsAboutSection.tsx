import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import CloudOffOutlinedIcon from '@mui/icons-material/CloudOffOutlined';
import { useTranslation } from 'react-i18next';
import { SettingsFeedbackEntry } from '../../feedback/index.js';

export function SettingsAboutSection(): ReactNode {
  const { t } = useTranslation();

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
      <Chip
        icon={<CloudOffOutlinedIcon fontSize="small" />}
        label={t('settings.about.offlineMode')}
        size="small"
        variant="outlined"
        color="default"
      />
      <Typography variant="body2" color="text.secondary">
        {t('settings.about.versionValue')}
      </Typography>
      <Typography variant="caption" color="text.disabled">
        {t('settings.about.license')}
      </Typography>
    </Box>
  );
}
