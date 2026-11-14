import type { ReactNode } from 'react';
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
