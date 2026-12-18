import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import { SANCTUARY_BUILD_EASING } from '../config/sanctuaryConfig.js';

export const SHEET_CONTAINER_SX = {
  position: 'fixed',
  left: 0,
  right: 0,
  bottom: 0,
  zIndex: 1400,
  display: 'flex',
  justifyContent: 'center',
  pointerEvents: 'auto',
} as const;

export const SHEET_CARD_SX = {
  position: 'relative',
  width: '100%',
  maxWidth: 440,
  bgcolor: 'background.paper',
  borderTopLeftRadius: '24px',
  borderTopRightRadius: '24px',
  px: 2.5,
  pt: 2.5,
  pb: 'calc(var(--safe-area-bottom, 0px) + 20px)',
  boxShadow: 12,
  animation: `sheetRise 450ms ${SANCTUARY_BUILD_EASING.sheet} both`,
  '@keyframes sheetRise': {
    '0%': { opacity: 0, transform: 'translateY(32px)' },
    '100%': { opacity: 1, transform: 'translateY(0)' },
  },
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
} as const;

const SHEET_CONFETTI = [
  { left: '10%', top: -5, color: 'festive.mango.main', round: false },
  { left: '24%', top: -4, color: 'festive.lagoon.main', round: true },
  { left: '39%', top: -6, color: 'festive.raspberry.main', round: false },
  { left: '62%', top: -5, color: 'festive.lilac.main', round: true },
  { left: '78%', top: -4, color: 'festive.lagoon.main', round: false },
  { left: '90%', top: -5, color: 'festive.mango.main', round: true },
] as const;

export function SheetConfettiSparks(): ReactNode {
  return (
    <>
      {SHEET_CONFETTI.map((dot, idx) => (
        <Box
          key={idx}
          aria-hidden="true"
          sx={{
            position: 'absolute',
            left: dot.left,
            top: dot.top,
            width: 8,
            height: 8,
            bgcolor: dot.color,
            borderRadius: dot.round ? '50%' : '2px',
            transform: dot.round ? 'none' : 'rotate(35deg)',
            pointerEvents: 'none',
          }}
        />
      ))}
    </>
  );
}
