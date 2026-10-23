import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Typography from '@mui/material/Typography';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import { useTranslation } from 'react-i18next';
import { ONLINE_UNLOCK_XP } from '../../economy/index.js';

export interface ArenaUnlockDialogProps {
  readonly open: boolean;
  readonly onClose: () => void;
}

export function ArenaUnlockDialog({ open, onClose }: ArenaUnlockDialogProps): ReactNode {
  const { t } = useTranslation();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      data-testid="arena-unlock-dialog"
      PaperProps={{
        sx: { borderRadius: 3, p: 2, textAlign: 'center' },
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1, mb: 1 }}>
        <EmojiEventsOutlinedIcon sx={{ fontSize: 56, color: 'warning.main' }} />
      </Box>
      <DialogTitle sx={{ fontWeight: 800, pt: 0 }}>{t('adventure.arenaUnlock.title')}</DialogTitle>
      <DialogContent sx={{ py: 1 }}>
        <Typography variant="body1" sx={{ color: 'text.secondary' }}>
          {t('adventure.arenaUnlock.description', { xp: ONLINE_UNLOCK_XP })}
        </Typography>
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'center', pb: 1, pt: 2 }}>
        <Button
          variant="contained"
          color="primary"
          size="large"
          fullWidth
          onClick={onClose}
          data-testid="arena-unlock-confirm-button"
          sx={{ fontWeight: 800, borderRadius: 2 }}
        >
          {t('adventure.arenaUnlock.button')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
