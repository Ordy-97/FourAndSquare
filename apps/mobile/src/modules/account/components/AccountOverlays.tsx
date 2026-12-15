import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import Snackbar from '@mui/material/Snackbar';
import SwipeableDrawer from '@mui/material/SwipeableDrawer';
import { SaveMergeChoiceBody } from '../../save-transfer/index.js';
import type { CloudSaveConflict } from '../model/types.js';
import { useAccountStore } from '../store/accountStore.js';
import { AccountReminderSheet } from './AccountReminderSheet.js';

const DRAWER_PAPER_SX = {
  maxWidth: { xs: '100%', sm: 440 },
  mx: 'auto',
  borderTopLeftRadius: 20,
  borderTopRightRadius: 20,
  p: 2,
} as const;

function CloudMergeDrawer({
  conflict,
  busy,
  onChoose,
}: {
  readonly conflict: CloudSaveConflict;
  readonly busy: boolean;
  readonly onChoose: (choice: 'local' | 'remote') => void;
}): ReactNode {
  return (
    <SwipeableDrawer
      anchor="bottom"
      open
      onOpen={() => {}}
      onClose={() => onChoose('local')}
      disableSwipeToOpen
      PaperProps={{ sx: DRAWER_PAPER_SX }}
      data-testid="account-cloud-merge-sheet"
    >
      <SaveMergeChoiceBody
        localSummary={conflict.localSummary}
        browserSummary={conflict.remoteSummary}
        busy={busy}
        onUseBrowser={() => onChoose('remote')}
        onKeepLocal={() => onChoose('local')}
      />
    </SwipeableDrawer>
  );
}

export function AccountOverlays(): ReactNode {
  const { t } = useTranslation();
  const conflict = useAccountStore((s) => s.conflict);
  const resolveConflict = useAccountStore((s) => s.resolveConflict);
  const feedbackKey = useAccountStore((s) => s.feedbackKey);
  const clearFeedback = useAccountStore((s) => s.clearFeedback);
  const [busy, setBusy] = useState(false);

  const choose = (choice: 'local' | 'remote') => {
    setBusy(true);
    void resolveConflict(choice).finally(() => setBusy(false));
  };

  return (
    <>
      <AccountReminderSheet />
      {conflict && <CloudMergeDrawer conflict={conflict} busy={busy} onChoose={choose} />}
      <Snackbar
        open={Boolean(feedbackKey)}
        autoHideDuration={4000}
        onClose={clearFeedback}
        message={feedbackKey ? t(feedbackKey) : ''}
      />
    </>
  );
}
