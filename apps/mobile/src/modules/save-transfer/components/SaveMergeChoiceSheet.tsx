import { useState, type ReactNode } from 'react';
import SwipeableDrawer from '@mui/material/SwipeableDrawer';
import { confirmKeepLocalSave, confirmUseBrowserSave } from '../hooks/useSaveTransferActions.js';
import { useSaveTransferStore } from '../store/saveTransferStore.js';
import { SaveMergeChoiceBody } from './SaveMergeChoiceBody.js';

const DRAWER_PAPER_SX = {
  maxWidth: { xs: '100%', sm: 440 },
  mx: 'auto',
  borderTopLeftRadius: 20,
  borderTopRightRadius: 20,
  p: 2.5,
} as const;

export function SaveMergeChoiceSheet(): ReactNode {
  const pendingMerge = useSaveTransferStore((s) => s.pendingMerge);
  const [busy, setBusy] = useState(false);
  if (!pendingMerge) return null;

  const runAction = (fn: () => Promise<void>) => {
    setBusy(true);
    void fn().finally(() => setBusy(false));
  };

  return (
    <SwipeableDrawer
      anchor="bottom"
      open={Boolean(pendingMerge)}
      onOpen={() => {}}
      onClose={() => runAction(confirmKeepLocalSave)}
      disableSwipeToOpen
      PaperProps={{ sx: DRAWER_PAPER_SX }}
      data-testid="save-merge-choice-sheet"
    >
      <SaveMergeChoiceBody
        localSummary={pendingMerge.localSummary}
        browserSummary={pendingMerge.browserSummary}
        busy={busy}
        onUseBrowser={() => runAction(confirmUseBrowserSave)}
        onKeepLocal={() => runAction(confirmKeepLocalSave)}
      />
    </SwipeableDrawer>
  );
}
