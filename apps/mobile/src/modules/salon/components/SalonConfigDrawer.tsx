import { useEffect, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import SwipeableDrawer from '@mui/material/SwipeableDrawer';
import Typography from '@mui/material/Typography';
import CloseIcon from '@mui/icons-material/Close';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { useTranslation } from 'react-i18next';
import type { SalonConfig } from '../model/index.js';
import { SalonConfigForm } from './SalonConfigForm.js';

export interface SalonConfigDrawerProps {
  readonly open: boolean;
  readonly config: SalonConfig;
  readonly onOpen: () => void;
  readonly onClose: () => void;
  readonly onApply: (config: SalonConfig) => void;
}

function DrawerHeader({ onClose }: { readonly onClose: () => void }): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
      <Typography variant="h6" sx={{ fontWeight: 800 }}>
        {t('lounge.drawerTitle')}
      </Typography>
      <IconButton size="small" onClick={onClose} aria-label={t('lounge.closeDrawer')}>
        <CloseIcon />
      </IconButton>
    </Box>
  );
}

const drawerPaperSx = {
  maxWidth: { xs: '100%', sm: 440 },
  mx: 'auto',
  borderTopLeftRadius: 20,
  borderTopRightRadius: 20,
  p: 2.5,
  maxHeight: '85vh',
  overflowY: 'auto',
} as const;

export function SalonConfigDrawer(props: SalonConfigDrawerProps): ReactNode {
  const { open, config, onOpen, onClose, onApply } = props;
  const { t } = useTranslation();
  const [draft, setDraft] = useState<SalonConfig>(config);

  useEffect(() => {
    if (open) setDraft(config);
  }, [open, config]);

  return (
    <SwipeableDrawer
      anchor="bottom"
      open={open}
      onOpen={onOpen}
      onClose={onClose}
      disableSwipeToOpen={false}
      PaperProps={{ sx: drawerPaperSx }}
    >
      <Box
        sx={{ width: 40, height: 4, bgcolor: 'divider', borderRadius: 2, mx: 'auto', mb: 1.5 }}
      />
      <DrawerHeader onClose={onClose} />
      <SalonConfigForm config={draft} onChange={setDraft} />
      <Box sx={{ mt: 3 }}>
        <Button
          variant="contained"
          color="primary"
          size="large"
          fullWidth
          startIcon={<PlayArrowIcon />}
          onClick={() => onApply(draft)}
          data-testid="salon-apply-btn"
          sx={{ py: 1.25, fontWeight: 800, fontSize: '1rem', minHeight: 48 }}
        >
          {t('lounge.play')}
        </Button>
      </Box>
    </SwipeableDrawer>
  );
}
