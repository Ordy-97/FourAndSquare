import type { ReactNode } from 'react';
import Popover from '@mui/material/Popover';
import type { StarSlotsConfig } from '@fourandsquare/game-core';
import type { StarSlotKind } from './LevelModalStarSlot.js';
import { StarSlotPopoverContent } from './StarPopoverContent.js';

const POPOVER_PAPER_SX = {
  p: 1.75,
  maxWidth: 264,
  borderRadius: '16px',
  border: '1.5px solid',
  borderColor: 'divider',
  boxShadow: 'var(--fas-arena-card-shadow)',
} as const;

export function StarSlotPopover({
  anchorEl,
  slot,
  starSlots,
  onClose,
}: {
  readonly anchorEl: HTMLElement | null;
  readonly slot: StarSlotKind | null;
  readonly starSlots: StarSlotsConfig;
  readonly onClose: () => void;
}): ReactNode {
  return (
    <Popover
      open={Boolean(anchorEl && slot)}
      anchorEl={anchorEl}
      onClose={onClose}
      anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      transformOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      slotProps={{ paper: { sx: POPOVER_PAPER_SX } }}
    >
      <StarSlotPopoverContent slot={slot} starSlots={starSlots} />
    </Popover>
  );
}
