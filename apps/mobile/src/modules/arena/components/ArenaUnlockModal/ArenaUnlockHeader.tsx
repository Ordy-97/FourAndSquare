import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import { MascotAvatar } from '../../../../shared/ui/index.js';

const HEADER_BOX_SX = {
  width: '100%',
  height: 110,
  background: 'var(--fas-arena-banner-bg)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 2,
};

const TROPHY_SX = {
  fontSize: 46,
  color: 'var(--fas-mascot-gold)',
  animation: 'fasBounceIn 400ms ease forwards',
};

export function ArenaUnlockHeader(): ReactNode {
  return (
    <Box sx={HEADER_BOX_SX}>
      <MascotAvatar expression="happy" size={58} testId="arena-unlock-mascot" />
      <EmojiEventsIcon data-testid="arena-unlock-trophy" sx={TROPHY_SX} />
    </Box>
  );
}
