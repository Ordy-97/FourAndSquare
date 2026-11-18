import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import CloseIcon from '@mui/icons-material/Close';
import InstallMobileIcon from '@mui/icons-material/InstallMobile';
import FlashOnIcon from '@mui/icons-material/FlashOn';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import { useTranslation } from 'react-i18next';
import { PwaInstallSteps } from './PwaInstallSteps.js';
import type { PwaPlatform } from './usePwaInstall.js';

export interface PwaInstallDialogProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly platform: PwaPlatform;
  readonly canPromptNative?: boolean;
  readonly onPromptNative?: () => void;
}

function BenefitsRow(): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', mt: 1 }}>
      <Chip
        icon={<FlashOnIcon sx={{ fontSize: '1rem !important' }} />}
        label={t('pwa.dialog.benefits.fullscreen')}
        size="small"
        variant="outlined"
        color="primary"
        sx={{ fontSize: '0.72rem' }}
      />
      <Chip
        icon={<AutoAwesomeIcon sx={{ fontSize: '1rem !important' }} />}
        label={t('pwa.dialog.benefits.offline')}
        size="small"
        variant="outlined"
        color="secondary"
        sx={{ fontSize: '0.72rem' }}
      />
    </Box>
  );
}

function PwaDialogHeader({ onClose }: { readonly onClose: () => void }): ReactNode {
  const { t } = useTranslation();
  return (
    <DialogTitle
      id="pwa-install-dialog-title"
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        pb: 1,
        pt: 2,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <InstallMobileIcon color="primary" />
        <Typography variant="h6" component="span" sx={{ fontWeight: 700 }}>
          {t('pwa.dialog.title')}
        </Typography>
      </Box>
      <IconButton onClick={onClose} size="small" aria-label={t('common.close')}>
        <CloseIcon fontSize="small" />
      </IconButton>
    </DialogTitle>
  );
}

interface PwaDialogFooterProps {
  readonly canPromptNative?: boolean;
  readonly onPromptNative?: () => void;
  readonly onClose: () => void;
}

function PwaDialogFooter({
  canPromptNative,
  onPromptNative,
  onClose,
}: PwaDialogFooterProps): ReactNode {
  const { t } = useTranslation();
  return (
    <DialogActions sx={{ px: 3, pb: 2.5, display: 'flex', flexDirection: 'column', gap: 1 }}>
      {canPromptNative && onPromptNative && (
        <Button
          variant="contained"
          color="primary"
          fullWidth
          onClick={onPromptNative}
          startIcon={<InstallMobileIcon />}
        >
          {t('pwa.dialog.nativePromptButton')}
        </Button>
      )}
      <Button
        variant={canPromptNative ? 'text' : 'contained'}
        color="primary"
        fullWidth
        onClick={onClose}
      >
        {t('pwa.dialog.close')}
      </Button>
    </DialogActions>
  );
}

export function PwaInstallDialog(props: PwaInstallDialogProps): ReactNode {
  const { open, onClose, platform, canPromptNative, onPromptNative } = props;
  const { t } = useTranslation();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      data-testid="pwa-install-dialog"
      aria-labelledby="pwa-install-dialog-title"
    >
      <PwaDialogHeader onClose={onClose} />
      <DialogContent sx={{ pt: 0.5, pb: 1.5 }}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
          {t('pwa.dialog.subtitle')}
        </Typography>
        <Chip
          label={t(`pwa.dialog.${platform}.badge`)}
          size="small"
          color="default"
          sx={{ fontWeight: 600, mb: 1 }}
        />
        <PwaInstallSteps platform={platform} />
        <BenefitsRow />
      </DialogContent>
      <PwaDialogFooter
        canPromptNative={canPromptNative}
        onPromptNative={onPromptNative}
        onClose={onClose}
      />
    </Dialog>
  );
}
