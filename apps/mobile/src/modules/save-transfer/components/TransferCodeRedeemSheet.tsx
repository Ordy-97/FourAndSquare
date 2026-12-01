import { useEffect, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import SwipeableDrawer from '@mui/material/SwipeableDrawer';
import Typography from '@mui/material/Typography';
import CloseIcon from '@mui/icons-material/Close';
import { useTranslation } from 'react-i18next';
import { redeemSaveTransferCode } from '../hooks/useSaveTransferActions.js';
import { SaveTransferError } from '../services/index.js';
import { useSaveTransferStore } from '../store/saveTransferStore.js';
import { TransferCodeRedeemForm } from './TransferCodeRedeemForm.js';

const DRAWER_PAPER_SX = {
  maxWidth: { xs: '100%', sm: 440 },
  mx: 'auto',
  borderTopLeftRadius: 20,
  borderTopRightRadius: 20,
  p: 2.5,
} as const;

function mapErrorKey(err: unknown): string {
  if (!(err instanceof SaveTransferError)) return 'saveTransfer.redeemSheet.errors.network';
  if (err.reason === 'invalid_format') return 'saveTransfer.redeemSheet.errors.invalidFormat';
  if (err.reason === 'rate_limited') return 'saveTransfer.redeemSheet.errors.rateLimited';
  if (err.reason === 'invalid_or_expired')
    return 'saveTransfer.redeemSheet.errors.invalidOrExpired';
  return 'saveTransfer.redeemSheet.errors.network';
}

function RedeemHeader({ onClose }: { readonly onClose: () => void }): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
      <Box>
        <Typography variant="h6" sx={{ fontWeight: 800 }}>
          {t('saveTransfer.redeemSheet.title')}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {t('saveTransfer.redeemSheet.subtitle')}
        </Typography>
      </Box>
      <IconButton
        onClick={onClose}
        aria-label={t('saveTransfer.redeemSheet.close')}
        sx={{ minWidth: 44, minHeight: 44 }}
      >
        <CloseIcon />
      </IconButton>
    </Box>
  );
}

function useRedeemFormController(open: boolean) {
  const [code, setCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorKey, setErrorKey] = useState<string | null>(null);
  useEffect(() => {
    if (!open) return;
    setCode('');
    setSubmitting(false);
    setErrorKey(null);
  }, [open]);

  const submit = async () => {
    setSubmitting(true);
    setErrorKey(null);
    try {
      await redeemSaveTransferCode(code, 'code');
    } catch (err: unknown) {
      setErrorKey(mapErrorKey(err));
    } finally {
      setSubmitting(false);
    }
  };
  return { code, setCode, submitting, errorKey, submit };
}

export function TransferCodeRedeemSheet(): ReactNode {
  const open = useSaveTransferStore((s) => s.redeemSheetOpen);
  const setOpen = useSaveTransferStore((s) => s.setRedeemSheetOpen);
  const f = useRedeemFormController(open);

  return (
    <SwipeableDrawer
      anchor="bottom"
      open={open}
      onOpen={() => {}}
      onClose={() => setOpen(false)}
      disableSwipeToOpen
      PaperProps={{ sx: DRAWER_PAPER_SX }}
      data-testid="transfer-redeem-sheet"
    >
      <Box
        sx={{ width: 40, height: 4, bgcolor: 'divider', borderRadius: 2, mx: 'auto', mb: 1.5 }}
      />
      <RedeemHeader onClose={() => setOpen(false)} />
      <TransferCodeRedeemForm
        code={f.code}
        submitting={f.submitting}
        errorKey={f.errorKey}
        onCodeChange={f.setCode}
        onSubmit={() => void f.submit()}
      />
    </SwipeableDrawer>
  );
}
