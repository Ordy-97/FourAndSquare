import type { ReactNode } from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import { useTranslation } from 'react-i18next';

export interface AbandonDialogProps {
  readonly open: boolean;
  readonly consumesLife?: boolean;
  readonly onCancel: () => void;
  readonly onConfirm: () => void;
}

function AbandonActions({
  onCancel,
  onConfirm,
}: {
  readonly onCancel: () => void;
  readonly onConfirm: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <DialogActions sx={{ px: 2, pb: 1.5 }}>
      <Button onClick={onCancel} color="inherit" data-testid="abandon-cancel-button">
        {t('adventure.abandon.cancel')}
      </Button>
      <Button
        onClick={onConfirm}
        color="error"
        variant="contained"
        data-testid="abandon-confirm-button"
      >
        {t('adventure.abandon.confirm')}
      </Button>
    </DialogActions>
  );
}

export function AbandonDialog({
  open,
  consumesLife = true,
  onCancel,
  onConfirm,
}: AbandonDialogProps): ReactNode {
  const { t } = useTranslation();
  const titleKey = consumesLife ? 'adventure.abandon.title' : 'adventure.abandon.titleFree';
  const messageKey = consumesLife ? 'adventure.abandon.message' : 'adventure.abandon.messageFree';

  return (
    <Dialog
      open={open}
      onClose={onCancel}
      data-testid="abandon-dialog"
      PaperProps={{ sx: { borderRadius: 3, p: 1 } }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 800 }}>
        <WarningAmberIcon color="warning" />
        {t(titleKey)}
      </DialogTitle>
      <DialogContent>
        <DialogContentText data-testid="abandon-dialog-message">{t(messageKey)}</DialogContentText>
      </DialogContent>
      <AbandonActions onCancel={onCancel} onConfirm={onConfirm} />
    </Dialog>
  );
}
