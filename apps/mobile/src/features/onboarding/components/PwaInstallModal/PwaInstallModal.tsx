import { useEffect, useRef, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { GameModal } from '@fourandsquare/ui';
import { analyticsService } from '../../../../services/analyticsService.js';
import { recordSessionPrompt } from '../../../../shared/lib/sessionPromptArbiter.js';
import { LOGO_SX, PERKS, PERKS_ROW_SX, PERK_BOX_SX } from './PwaInstallModalStyles.js';

export interface PwaInstallModalProps {
  readonly open: boolean;
  readonly onInstall: () => void;
  readonly onDismiss: () => void;
}

function PerksRow(): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={PERKS_ROW_SX}>
      {PERKS.map((perk) => {
        const Icon = perk.Icon;
        return (
          <Box key={perk.labelKey} sx={PERK_BOX_SX}>
            <Icon color="primary" sx={{ fontSize: 28 }} />
            <Typography
              variant="caption"
              sx={{ fontWeight: 600, color: 'text.secondary', textAlign: 'center' }}
            >
              {t(perk.labelKey, perk.fallback)}
            </Typography>
          </Box>
        );
      })}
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
  const handleInstall = () => {
    analyticsService.track({ eventName: 'pwa_installed' });
    onInstall();
  };

  return (
    <>
      <Button
        variant="contained"
        fullWidth
        onClick={handleInstall}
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
  const trackedPromptRef = useRef(false);

  useEffect(() => {
    if (open) {
      recordSessionPrompt('pwaInstall');
      if (!trackedPromptRef.current) {
        trackedPromptRef.current = true;
        analyticsService.track({ eventName: 'pwa_install_prompted' });
      }
    }
  }, [open]);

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
        {t('pwa.modal.subtitle', 'Lance le jeu en un tap pour une expérience plus fluide.')}
      </Typography>
      <PerksRow />
      <InstallModalButtons onInstall={onInstall} onDismiss={onDismiss} />
    </GameModal>
  );
}
