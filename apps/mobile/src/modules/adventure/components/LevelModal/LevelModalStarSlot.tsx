import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import StarIcon from '@mui/icons-material/Star';
import type { StarSlotsConfig } from '@fourandsquare/game-core';
import { renderSlotConditionIcon, type StarSlotKind } from './LevelModalStarIcons.js';

export {
  ChallengeConditionIcon,
  formatChallengeLabel,
  renderSlotConditionIcon,
  type StarSlotKind,
} from './LevelModalStarIcons.js';

const SLOT_BASE_SX = {
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'flex-start',
  gap: 0.6,
  minWidth: 44,
  minHeight: 84,
  px: 0.75,
  pt: 1.25,
  pb: 0.85,
  border: '1.5px solid',
  borderBottomWidth: '3.5px',
  borderRadius: '12px',
  boxShadow: 'var(--fas-arena-tile-shadow)',
  cursor: 'pointer',
  transition: 'transform 120ms ease, filter 120ms ease',
  '&:hover': { filter: 'brightness(0.97)' },
  '&:active': { transform: 'translateY(1.5px)', borderBottomWidth: '2px' },
} as const;

const MEDALLION_SX = {
  width: 34,
  height: 34,
  borderRadius: '10px',
  display: 'grid',
  placeItems: 'center',
  background: 'var(--fas-arena-icon-badge-bg)',
  border: '1px solid var(--fas-arena-icon-badge-border)',
  boxShadow: 'var(--fas-arena-icon-badge-shadow)',
} as const;

const LABEL_SX = {
  fontSize: '11px',
  fontWeight: 700,
  lineHeight: 1.15,
  textAlign: 'center',
  color: 'text.primary',
  maxWidth: '100%',
  display: '-webkit-box',
  WebkitLineClamp: 2,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
} as const;

function getSlotColors(slot: StarSlotKind, earned: boolean) {
  if (earned) {
    return {
      borderColor: 'warning.main',
      bgcolor: 'rgb(var(--mui-palette-warning-mainChannel) / 0.14)',
      iconColor: 'warning.main',
    };
  }
  if (slot === 'motif') {
    return {
      borderColor: 'primary.main',
      bgcolor: 'var(--fas-arena-tile-active-bg)',
      iconColor: 'primary.main',
    };
  }
  return { borderColor: 'divider', bgcolor: 'background.paper', iconColor: 'text.secondary' };
}

function SlotCornerIndicators({
  slot,
  earned,
}: {
  readonly slot: StarSlotKind;
  readonly earned: boolean;
}): ReactNode {
  return (
    <>
      {slot === 'motif' ? (
        <InfoOutlinedIcon
          sx={{
            position: 'absolute',
            top: 6,
            left: 6,
            fontSize: 13,
            color: 'primary.main',
            opacity: 0.78,
          }}
        />
      ) : null}
      {earned ? (
        <StarIcon
          sx={{ position: 'absolute', top: 5, right: 6, fontSize: 17, color: 'warning.main' }}
        />
      ) : (
        <StarBorderIcon
          sx={{ position: 'absolute', top: 5, right: 6, fontSize: 16, color: 'text.disabled' }}
        />
      )}
    </>
  );
}

export function StarSlotButton({
  slot,
  earned,
  label,
  starSlots,
  onOpen,
}: {
  readonly slot: StarSlotKind;
  readonly earned: boolean;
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
      aria-label={label}
      onClick={(e) => onOpen(e.currentTarget, slot)}
      sx={{ ...SLOT_BASE_SX, borderColor: palette.borderColor, bgcolor: palette.bgcolor }}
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
