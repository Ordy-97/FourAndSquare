import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import OfflineBoltIcon from '@mui/icons-material/OfflineBolt';
import NotificationsIcon from '@mui/icons-material/Notifications';
import SpeedIcon from '@mui/icons-material/Speed';
import { useTranslation } from 'react-i18next';
import { GameModal } from '@fourandsquare/ui';

export interface PwaInstallModalProps {
  readonly open: boolean;
  readonly onInstall: () => void;
  readonly onDismiss: () => void;
}

interface PerkItem {
  readonly icon: ReactNode;
  readonly labelKey: string;
  readonly fallback: string;
}

const PERKS: readonly PerkItem[] = [
  {
    icon: <OfflineBoltIcon color="primary" sx={{ fontSize: 28 }} />,
    labelKey: 'pwa.modal.perkOffline',
    fallback: 'Hors ligne',
  },
  {
    icon: <NotificationsIcon color="primary" sx={{ fontSize: 28 }} />,
    labelKey: 'pwa.modal.perkReminders',
    fallback: 'Rappels',
  },
  {
    icon: <SpeedIcon color="primary" sx={{ fontSize: 28 }} />,
    labelKey: 'pwa.modal.perkSpeed',
    fallback: 'Plus rapide',
  },
];

const LOGO_SX = {
  width: 56,
  height: 56,
  borderRadius: '12px',
  display: 'block',
  mx: 'auto',
  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.12)',
};

const PERKS_ROW_SX = {
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  gap: 2,
  my: 2,
};

const PERK_BOX_SX = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  flex: 1,
  gap: 0.5,
};

function PerksRow(): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={PERKS_ROW_SX}>
      {PERKS.map((perk) => (
        <Box key={perk.labelKey} sx={PERK_BOX_SX}>
          {perk.icon}
          <Typography
            variant="caption"
            sx={{ fontWeight: 600, color: 'text.secondary', textAlign: 'center' }}
          >
            {t(perk.labelKey, perk.fallback)}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}

function InstallModalButtons({
  onInstall,
  onDismiss,
}: {
  readonly onInstall: () => void;
  readonly onDismiss: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <>
      <Button
        variant="contained"
        fullWidth
        onClick={onInstall}
        data-testid="pwa-install-submit"
        sx={{ borderRadius: '50px', height: 48, mt: 2, fontWeight: 700 }}
      >
        {t('pwa.modal.install', 'Installer')}
      </Button>
      <Button
        variant="text"
        fullWidth
        onClick={onDismiss}
        data-testid="pwa-install-dismiss"
        sx={{ color: 'text.secondary', borderRadius: '50px', mt: 0.5 }}
      >
        {t('pwa.modal.notNow', 'Pas maintenant')}
      </Button>
    </>
  );
}

export function PwaInstallModal({ open, onInstall, onDismiss }: PwaInstallModalProps): ReactNode {
  const { t } = useTranslation();

  return (
    <GameModal open={open} onClose={onDismiss} variant="default" data-testid="pwa-install-modal">
      <Box component="img" src="/faslogo.png" alt="FourAndSquare" sx={LOGO_SX} />
      <Typography variant="h6" sx={{ fontWeight: 700, textAlign: 'center', mt: 1.5, mb: 0.5 }}>
        {t('pwa.modal.title', 'Installe FourAndSquare')}
      </Typography>
      <Typography
        variant="body2"
        sx={{
          color: 'text.secondary',
          textAlign: 'center',
          maxWidth: 280,
          mx: 'auto',
          lineHeight: 1.3,
        }}
      >
        {t('pwa.modal.subtitle', 'Lance le jeu en un tap, même sans connexion.')}
      </Typography>
      <PerksRow />
      <InstallModalButtons onInstall={onInstall} onDismiss={onDismiss} />
    </GameModal>
  );
}
