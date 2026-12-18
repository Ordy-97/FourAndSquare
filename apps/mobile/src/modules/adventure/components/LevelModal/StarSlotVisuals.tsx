import type { ReactNode } from 'react';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import StarIcon from '@mui/icons-material/Star';
import type { StarSlotKind } from './LevelModalStarIcons.js';

export const SLOT_BASE_SX = {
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

export const MEDALLION_SX = {
  width: 34,
  height: 34,
  borderRadius: '10px',
  display: 'grid',
  placeItems: 'center',
  background: 'var(--fas-arena-icon-badge-bg)',
  border: '1px solid var(--fas-arena-icon-badge-border)',
  boxShadow: 'var(--fas-arena-icon-badge-shadow)',
} as const;

export const LABEL_SX = {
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

export function getSlotColors(slot: StarSlotKind, earned: boolean) {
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

export function buildSlotButtonSx(palette: ReturnType<typeof getSlotColors>, halo?: boolean) {
  return {
    ...SLOT_BASE_SX,
    borderColor: halo ? 'warning.main' : palette.borderColor,
    bgcolor: palette.bgcolor,
    boxShadow: halo
      ? '0 0 0 4px rgb(var(--mui-palette-warning-mainChannel) / 0.55)'
      : SLOT_BASE_SX.boxShadow,
    '@keyframes slotDiscoveryHalo': {
      '0%, 100%': { boxShadow: '0 0 0 2px rgb(var(--mui-palette-warning-mainChannel) / 0.35)' },
      '50%': { boxShadow: '0 0 0 7px rgb(var(--mui-palette-warning-mainChannel) / 0.75)' },
    },
    animation: halo ? 'slotDiscoveryHalo 750ms ease-in-out 2' : 'none',
    '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
  };
}

export function SlotCornerIndicators({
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
