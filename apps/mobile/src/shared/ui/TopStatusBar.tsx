import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import { Logo } from './brand/index.js';

interface TopStatusBarProps {
  readonly children?: ReactNode;
}

export function TopStatusBar({ children }: TopStatusBarProps): ReactNode {
  return (
    <Box
      component="header"
      aria-label="Status Bar"
      sx={{
        width: '100%',
        height: 36,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        px: 2,
        bgcolor: 'background.default',
      }}
    >
      <Logo size={24} />
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>{children}</Box>
    </Box>
  );
}
