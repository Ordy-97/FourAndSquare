import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import InstallMobileIcon from '@mui/icons-material/InstallMobile';
import { useTranslation } from 'react-i18next';

export interface PwaInstallBannerProps {
  readonly onInstall: () => void;
  readonly onDismiss: () => void;
}

const BANNER_PAPER_SX = {
  ml: { xs: 1, sm: 2 },
  mr: { xs: 6.5, sm: 7.5 },
  mt: 0.5,
  mb: 0.75,
  px: 1,
  py: 0.5,
  borderRadius: 2,
  border: '1px solid',
  borderColor: 'divider',
  bgcolor: 'background.paper',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 1,
  boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
};

const BANNER_ICON_BOX_SX = {
  width: 26,
  height: 26,
  borderRadius: 1.5,
  bgcolor: 'primary.main',
  color: 'primary.contrastText',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
};

function BannerInfo(): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1, minWidth: 0 }}>
      <Box sx={BANNER_ICON_BOX_SX}>
        <InstallMobileIcon sx={{ fontSize: 16 }} />
      </Box>
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography
          variant="caption"
          component="div"
          noWrap
          sx={{ fontWeight: 700, fontSize: '0.74rem', lineHeight: 1.15 }}
        >
          {t('pwa.banner.title')}
        </Typography>
        <Typography
          variant="caption"
          component="div"
          noWrap
          color="text.secondary"
          sx={{ fontSize: '0.66rem', lineHeight: 1.15 }}
        >
          {t('pwa.banner.description')}
        </Typography>
      </Box>
    </Box>
  );
}

function BannerActions({ onInstall, onDismiss }: PwaInstallBannerProps): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
      <Button
        variant="contained"
        size="small"
        onClick={onInstall}
        data-testid="pwa-install-banner-button"
        sx={{
          fontWeight: 700,
          fontSize: '0.7rem',
          px: 1,
          py: 0.25,
          minHeight: 26,
          minWidth: 0,
          borderRadius: 1.5,
          textTransform: 'none',
        }}
      >
        {t('pwa.banner.button')}
      </Button>
      <IconButton
        size="small"
        onClick={onDismiss}
        aria-label={t('pwa.banner.dismiss')}
        sx={{ color: 'text.secondary', p: 0.25 }}
      >
        <CloseIcon sx={{ fontSize: 16 }} />
      </IconButton>
    </Box>
  );
}

export function PwaInstallBanner(props: PwaInstallBannerProps): ReactNode {
  return (
    <Paper elevation={0} data-testid="pwa-install-banner" sx={BANNER_PAPER_SX}>
      <BannerInfo />
      <BannerActions onInstall={props.onInstall} onDismiss={props.onDismiss} />
    </Paper>
  );
}
