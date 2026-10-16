import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import { Outlet } from 'react-router';
import { BottomNavBar } from './BottomNavBar.js';

export function AppLayout(): ReactNode {
  return (
    <Box
      sx={{
        width: '100%',
        minHeight: '100dvh',
        bgcolor: 'background.default',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Outlet />
      <BottomNavBar />
    </Box>
  );
}
