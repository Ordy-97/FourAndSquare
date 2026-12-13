import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CropSquareRoundedIcon from '@mui/icons-material/CropSquareRounded';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import SquareRoundedIcon from '@mui/icons-material/SquareRounded';
import { OBJECTIVE_FILL_ANIMATION_MS, OBJECTIVE_VISUAL_SQUARES_MAX } from '../../config/index.js';

export interface SquaresRowProgressProps {
  readonly current: number;
  readonly target: number;
  readonly goldSlots?: number;
  readonly isFat?: boolean;
  readonly hasPointToHit?: boolean;
  readonly fatLabel?: string;
}

const filledIconSx = {
  fontSize: '1.15rem',
  color: 'primary.main',
  animation: `objectiveSquareFill ${OBJECTIVE_FILL_ANIMATION_MS}ms cubic-bezier(0.2, 0.9, 0.3, 1)`,
  '@keyframes objectiveSquareFill': {
    '0%': { transform: 'scale(0.65)' },
    '60%': { transform: 'scale(1.18)' },
    '100%': { transform: 'scale(1)' },
  },
  '@media (prefers-reduced-motion: reduce)': {
    animation: 'none',
  },
} as const;

const goldFilledIconSx = {
  ...filledIconSx,
  color: 'warning.main',
} as const;

const emptyIconSx = {
  fontSize: '1.15rem',
  color: 'text.disabled',
} as const;

function SquaresCounterText({
  clamped,
  safeTarget,
  clampedGold,
}: {
  readonly clamped: number;
  readonly safeTarget: number;
  readonly clampedGold: number;
}): ReactNode {
  return (
    <Box
      sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.35 }}
      data-testid="objective-squares-counter"
    >
      <SquareRoundedIcon
        sx={{ fontSize: '1rem', color: clampedGold > 0 ? 'warning.main' : 'primary.main' }}
      />
      <Typography variant="caption" sx={{ fontWeight: 800 }}>
        {clamped}/{safeTarget}
      </Typography>
      {clampedGold > 0 && (
        <Typography
          variant="caption"
          data-testid="objective-gold-bonus-badge"
          sx={{ fontWeight: 800, color: 'warning.main' }}
        >
          (+{clampedGold / 2} ×2)
        </Typography>
      )}
    </Box>
  );
}

function SquaresVisualContent({
  clamped,
  safeTarget,
  clampedGold,
}: {
  readonly clamped: number;
  readonly safeTarget: number;
  readonly clampedGold: number;
}): ReactNode {
  if (safeTarget > OBJECTIVE_VISUAL_SQUARES_MAX) {
    return (
      <SquaresCounterText clamped={clamped} safeTarget={safeTarget} clampedGold={clampedGold} />
    );
  }
  return Array.from({ length: safeTarget }, (_, idx) => {
    if (idx >= clamped) {
      return (
        <CropSquareRoundedIcon key={idx} sx={emptyIconSx} data-testid="objective-square-empty" />
      );
    }
    const isGold = idx < clampedGold;
    return (
      <SquareRoundedIcon
        key={idx}
        sx={isGold ? goldFilledIconSx : filledIconSx}
        data-gold={isGold ? 'true' : undefined}
        data-testid="objective-square-filled"
      />
    );
  });
}

export function SquaresRowProgress({
  current,
  target,
  goldSlots = 0,
  isFat,
  hasPointToHit,
  fatLabel,
}: SquaresRowProgressProps): ReactNode {
  const safeTarget = Math.max(1, target);
  const clamped = Math.max(0, Math.min(safeTarget, current));
  const clampedGold = Math.max(0, Math.min(clamped, goldSlots));

  return (
    <Box
      sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.4 }}
      data-testid="objective-squares-visual"
      data-filled-count={clamped}
      data-gold-slots={clampedGold}
      data-target-count={safeTarget}
    >
      {hasPointToHit && (
        <FiberManualRecordIcon sx={{ fontSize: '0.75rem', color: 'warning.main' }} />
      )}
      <SquaresVisualContent clamped={clamped} safeTarget={safeTarget} clampedGold={clampedGold} />
      {isFat && fatLabel && (
        <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', ml: 0.25 }}>
          {fatLabel}
        </Typography>
      )}
    </Box>
  );
}
