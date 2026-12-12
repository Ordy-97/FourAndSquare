import { useEffect, type ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import { useTranslation } from 'react-i18next';
import { holdOverlaySlotIfFree, releaseOverlaySlot } from '../../../shared/lib/overlaySlot.js';
import { useSaveTransferStore } from '../store/saveTransferStore.js';
import { SaveMergeChoiceSheet } from './SaveMergeChoiceSheet.js';
import { TransferCodeRedeemSheet } from './TransferCodeRedeemSheet.js';

export function SaveTransferOverlays(): ReactNode {
  const { t } = useTranslation();
  const toast = useSaveTransferStore((s) => s.toastMessage);
  const setToast = useSaveTransferStore((s) => s.setToastMessage);
  const isSheetOpen = useSaveTransferStore((s) => s.redeemSheetOpen || Boolean(s.pendingMerge));

  useEffect(() => {
    if (isSheetOpen) return holdOverlaySlotIfFree('saveTransfer');
    releaseOverlaySlot('saveTransfer');
    return undefined;
  }, [isSheetOpen]);

  return (
    <>
      <TransferCodeRedeemSheet />
      <SaveMergeChoiceSheet />
      <Snackbar
        open={Boolean(toast)}
        autoHideDuration={4000}
        onClose={() => setToast(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        {toast ? (
          <Alert
            severity={toast.severity}
            onClose={() => setToast(null)}
            data-testid="save-transfer-toast"
          >
            {t(toast.textKey)}
          </Alert>
        ) : undefined}
      </Snackbar>
    </>
  );
}
