import type { ReactNode } from 'react';
import Box from '@mui/material/Box';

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
        minHeight: { xs: 48, sm: 52 },
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        px: { xs: 1, sm: 2 },
        py: 1,
        bgcolor: 'background.default',
      }}
    >
      {children}
    </Box>
  );
}
