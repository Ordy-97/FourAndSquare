import { useEffect, type ReactNode } from 'react';
import { recordSessionPrompt } from '../../../shared/lib/sessionPromptArbiter.js';
import { ArenaUnlockModal } from '../../arena/index.js';

export interface ArenaUnlockDialogProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly onDiscover?: () => void;
}

export function ArenaUnlockDialog({
  open,
  onClose,
  onDiscover,
}: ArenaUnlockDialogProps): ReactNode {
  useEffect(() => {
    if (open) recordSessionPrompt('arenaUnlock');
  }, [open]);

  return (
    <ArenaUnlockModal
      open={open}
      onClose={onClose}
      onConfirm={onDiscover ?? onClose}
      onDiscover={onDiscover ?? onClose}
      onLater={onClose}
    />
  );
}
