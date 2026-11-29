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
        minHeight: { xs: 40, sm: 44 },
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        px: { xs: 0.5, sm: 1.5 },
        py: 0.5,
        bgcolor: 'background.default',
      }}
    >
      {children}
    </Box>
  );
}
