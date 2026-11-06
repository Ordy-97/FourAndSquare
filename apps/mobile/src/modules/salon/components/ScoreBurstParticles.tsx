import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import StarIcon from '@mui/icons-material/Star';
import Typography from '@mui/material/Typography';
import { BURST_PARTICLES } from '../config/hudConfig.js';
import { hudSxKeyframes } from './hudKeyframes.js';

const plusOneWrapperSx = {
  position: 'absolute',
  top: -6,
  right: -4,
  display: 'flex',
  alignItems: 'center',
  gap: 0.25,
  zIndex: 10,
  pointerEvents: 'none',
  animation: 'hudFloatUpFade 0.9s cubic-bezier(0.2, 0.8, 0.2, 1) forwards',
  ...hudSxKeyframes.floatUpFade,
  '@media (prefers-reduced-motion: reduce)': {
    animation: 'none',
    opacity: 0,
  },
} as const;

const plusOneTextSx = {
  fontWeight: 900,
  fontSize: '1.25rem',
  color: '#fbbf24',
  textShadow: '0 1px 0 #b45309, 0 2px 4px rgba(0,0,0,0.6), 0 0 12px rgba(251, 191, 36, 0.9)',
  lineHeight: 1,
} as const;

export function ScoreBurstParticles(): ReactNode {
  return (
    <Box sx={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      <Box sx={plusOneWrapperSx}>
        <Typography sx={plusOneTextSx}>+1</Typography>
        <StarIcon sx={{ fontSize: 16, color: '#f59e0b', filter: 'drop-shadow(0 0 4px #fbbf24)' }} />
      </Box>
      {BURST_PARTICLES.map((p) => (
        <Box
          key={p.id}
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            width: p.size,
            height: p.isSquare ? p.size : p.size * 1.5,
            borderRadius: p.isSquare ? '1px' : '9999px',
            bgcolor: p.color,
            boxShadow: `0 0 4px ${p.color}`,
            transform: `translate(${p.dx}px, ${p.dy}px) rotate(${p.rotate}deg)`,
            opacity: 0,
            animation: 'hudFloatUpFade 0.8s ease-out forwards',
            ...hudSxKeyframes.floatUpFade,
            '@media (prefers-reduced-motion: reduce)': {
              animation: 'none',
            },
          }}
        />
      ))}
    </Box>
  );
}
