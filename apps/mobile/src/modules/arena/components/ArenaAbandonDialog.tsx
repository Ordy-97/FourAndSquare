import type { ReactNode } from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';

export interface ArenaAbandonDialogProps {
  readonly open: boolean;
  readonly stakeAmount: number;
  readonly onCancel: () => void;
  readonly onConfirm: () => Promise<void>;
}

export function ArenaAbandonDialog({
  open,
  stakeAmount,
  onCancel,
  onConfirm,
}: ArenaAbandonDialogProps): ReactNode {
  const { t } = useTranslation();

  return (
    <Dialog open={open} onClose={onCancel} data-testid="arena-abandon-dialog">
      <DialogTitle sx={{ fontWeight: 800 }}>{t('arena.abandonTitle')}</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary">
          {t('arena.abandonBody', { stake: stakeAmount })}
        </Typography>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onCancel} sx={{ minHeight: 44 }}>
          {t('common.back')}
        </Button>
        <Button
          variant="contained"
          color="error"
          data-testid="arena-abandon-confirm-btn"
          onClick={() => void onConfirm()}
          sx={{ minHeight: 44 }}
        >
          {t('arena.abandonConfirm')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
