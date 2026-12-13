import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { StarSlotsConfig } from '@fourandsquare/game-core';
import {
  ChallengeConditionIcon,
  formatChallengeLabel,
  renderSlotConditionIcon,
  type StarSlotKind,
} from './LevelModalStarIcons.js';
import {
  LABEL_SX,
  MEDALLION_SX,
  SlotCornerIndicators,
  buildSlotButtonSx,
  getSlotColors,
} from './StarSlotVisuals.js';

export { ChallengeConditionIcon, formatChallengeLabel, renderSlotConditionIcon, type StarSlotKind };

export function StarSlotButton({
  slot,
  earned,
  halo,
  label,
  starSlots,
  onOpen,
}: {
  readonly slot: StarSlotKind;
  readonly earned: boolean;
  readonly halo?: boolean;
  readonly label: string;
  readonly starSlots: StarSlotsConfig;
  readonly onOpen: (el: HTMLElement, slot: StarSlotKind) => void;
}): ReactNode {
  const palette = getSlotColors(slot, earned);
  return (
    <Box
      component="button"
      type="button"
      data-testid={`star-slot-${slot}`}
      data-earned={String(earned)}
      data-discovery-halo={halo ? 'true' : undefined}
      aria-label={label}
      onClick={(e) => onOpen(e.currentTarget, slot)}
      sx={buildSlotButtonSx(palette, halo)}
    >
      <SlotCornerIndicators slot={slot} earned={earned} />
      <Box sx={{ ...MEDALLION_SX, color: palette.iconColor }}>
        {renderSlotConditionIcon(slot, starSlots, 20)}
      </Box>
      <Typography variant="caption" sx={LABEL_SX}>
        {label}
      </Typography>
    </Box>
  );
}
