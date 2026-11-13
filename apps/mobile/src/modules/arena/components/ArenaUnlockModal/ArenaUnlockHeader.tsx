import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';

const HEADER_BOX_SX = {
  width: '100%',
  height: 110,
  background: 'linear-gradient(135deg, #2E3192 0%, #1a1f6b 100%)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const TROPHY_SX = {
  fontSize: 48,
  color: '#F5C518',
  animation: 'fasBounceIn 400ms ease forwards',
};

export function ArenaUnlockHeader(): ReactNode {
  return (
    <Box sx={HEADER_BOX_SX}>
      <EmojiEventsIcon data-testid="arena-unlock-trophy" sx={TROPHY_SX} />
    </Box>
  );
}
