import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { HUD_COLORS } from '../config/hudConfig.js';
import { hudSxKeyframes } from './hudKeyframes.js';
import { PlayerReplayBadge } from './PlayerReplayBadge.js';
import { ScoreBurstEffect } from './ScoreBurstEffect.js';

export interface PlayerScorePillProps {
  readonly isP1: boolean;
  readonly isHuman: boolean;
  readonly name: string;
  readonly score: number;
  readonly isActive: boolean;
  readonly showReplay: boolean;
}

const basePillSx = {
  flex: 1,
  minWidth: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  px: 1,
  py: 0.5,
  borderRadius: 9999,
  color: '#ffffff',
  transition: 'all 250ms ease',
} as const;

const scoreBoxSx = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  minWidth: 26,
  bgcolor: HUD_COLORS.insetScoreBg,
  px: 0.75,
  py: 0.25,
  borderRadius: 2,
  border: '1px solid rgba(255, 255, 255, 0.1)',
  boxShadow: 'inset 0 1px 3px rgba(0, 0, 0, 0.4)',
  flexShrink: 0,
} as const;

function getInactivePillSx() {
  return {
    ...basePillSx,
    bgcolor: HUD_COLORS.inactiveBg,
    border: '1px solid rgba(255, 255, 255, 0.12)',
    opacity: 0.65,
    filter: 'grayscale(35%)',
  };
}

function getActivePillSx(isP1: boolean, isHuman: boolean) {
  return {
    ...basePillSx,
    background: isP1 ? HUD_COLORS.p1Gradient : HUD_COLORS.p2Gradient,
    border: isHuman
      ? `1.8px solid ${HUD_COLORS.goldBorder}`
      : '1.5px solid rgba(255, 255, 255, 0.5)',
    boxShadow: isHuman ? `0 0 14px ${HUD_COLORS.goldGlow}` : '0 2px 8px rgba(0, 0, 0, 0.25)',
    animation: isHuman ? 'hudOrbitGlow 2s ease-in-out infinite' : 'none',
    ...hudSxKeyframes.orbitGlow,
    opacity: 1,
    filter: 'none',
    '@media (prefers-reduced-motion: reduce)': {
      animation: 'none',
    },
  };
}

export function PlayerScorePill({
  isP1,
  isHuman,
  name,
  score,
  isActive,
  showReplay,
}: PlayerScorePillProps): ReactNode {
  const pillSx = isActive ? getActivePillSx(isP1, isHuman) : getInactivePillSx();

  return (
    <Box sx={pillSx}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, minWidth: 0, flex: 1, mr: 0.5 }}>
        <Typography
          variant="body2"
          sx={{
            fontWeight: 800,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
          data-testid={`salon-hud-${isP1 ? 'p1' : 'p2'}-name`}
        >
          {name}
        </Typography>
        {showReplay && <PlayerReplayBadge isHuman={isHuman} />}
      </Box>

      <Box sx={scoreBoxSx}>
        <ScoreBurstEffect score={score} isHuman={isHuman} />
      </Box>
    </Box>
  );
}
