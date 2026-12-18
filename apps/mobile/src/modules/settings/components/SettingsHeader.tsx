import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';

export function SettingsHeader(): ReactNode {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      void navigate('/');
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.25,
        pt: 'calc(var(--safe-area-top, env(safe-area-inset-top, 0px)) + 10px)',
        pb: 1.25,
        px: { xs: 1.5, sm: 2 },
        borderBottom: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
      }}
    >
      <IconButton
        size="medium"
        onClick={handleBack}
        aria-label={t('common.back')}
        data-testid="settings-back-button"
        edge="start"
      >
        <ArrowBackIcon />
      </IconButton>
      <Typography variant="h6" component="h1" sx={{ fontWeight: 700, flex: 1 }}>
        {t('settings.title')}
      </Typography>
    </Box>
  );
}
