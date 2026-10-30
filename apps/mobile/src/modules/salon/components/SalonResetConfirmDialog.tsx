import type { ReactNode } from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import RestartAltOutlinedIcon from '@mui/icons-material/RestartAltOutlined';
import { useTranslation } from 'react-i18next';

export interface SalonResetConfirmDialogProps {
  readonly open: boolean;
  readonly onCancel: () => void;
  readonly onConfirm: () => void;
}

const dialogPaperSx = {
  borderRadius: 3,
  p: 1,
  maxWidth: 360,
  mx: 'auto',
} as const;

export function SalonResetConfirmDialog({
  open,
  onCancel,
  onConfirm,
}: SalonResetConfirmDialogProps): ReactNode {
  const { t } = useTranslation();

  return (
    <Dialog open={open} onClose={onCancel} PaperProps={{ sx: dialogPaperSx }}>
      <DialogTitle sx={{ fontWeight: 800 }}>{t('lounge.resetTitle')}</DialogTitle>
      <DialogContent>
        <DialogContentText>{t('lounge.resetMessage')}</DialogContentText>
      </DialogContent>
      <DialogActions sx={{ px: 2, pb: 1.5, gap: 1 }}>
        <Button
          variant="outlined"
          color="inherit"
          onClick={onCancel}
          data-testid="salon-reset-cancel"
        >
          {t('lounge.resetCancel')}
        </Button>
        <Button
          variant="contained"
          color="error"
          startIcon={<RestartAltOutlinedIcon />}
          onClick={onConfirm}
          data-testid="salon-reset-confirm"
        >
          {t('lounge.resetConfirm')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
