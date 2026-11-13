import type { ReactNode } from 'react';
import { ArenaUnlockModal } from '../../arena/index.js';

export interface ArenaUnlockDialogProps {
  readonly open: boolean;
  readonly onClose: () => void;
}

export function ArenaUnlockDialog({ open, onClose }: ArenaUnlockDialogProps): ReactNode {
  return <ArenaUnlockModal open={open} onClose={onClose} onConfirm={onClose} onLater={onClose} />;
}
