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
import { usePwaInstall } from '../../../shared/pwa/index.js';

export function SettingsPwaSection(): ReactNode {
  const { t } = useTranslation();
  const { isStandalone, promptInstall } = usePwaInstall();

  return (
    <Card variant="outlined">
      <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, p: 2 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
          {t('pwa.settings.title')}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {t('pwa.settings.installDesc')}
        </Typography>
        <Box sx={{ pt: 0.5 }}>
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
            >
              {t('pwa.settings.installBtn')}
            </Button>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}
