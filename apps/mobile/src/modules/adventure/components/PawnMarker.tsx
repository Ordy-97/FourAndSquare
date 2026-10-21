import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import { Logo } from '../../../shared/ui/index.js';

export function PawnMarker(): ReactNode {
  return (
    <Box
      data-testid="player-pawn"
      sx={{
        position: 'absolute',
        top: -18,
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.25))',
      }}
    >
      <Logo size={22} />
    </Box>
  );
}
