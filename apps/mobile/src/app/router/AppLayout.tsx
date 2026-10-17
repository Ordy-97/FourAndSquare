import { Suspense, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Container from '@mui/material/Container';
import { Outlet } from 'react-router';
import { TopStatusBar, OfflineChip } from '../../shared/ui/index.js';
import { EconomyBar } from '../../modules/economy/index.js';
import { BottomNavBar } from './BottomNavBar.js';

function ScreenFallback(): ReactNode {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '40vh',
      }}
    >
      <CircularProgress size={32} />
    </Box>
  );
}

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
      <Container
        maxWidth="xs"
        disableGutters
        sx={{
          width: '100%',
          maxWidth: { xs: '100%', sm: 440 },
          minWidth: 360,
          mx: 'auto',
        }}
      >
        <TopStatusBar>
          <EconomyBar />
          <OfflineChip />
        </TopStatusBar>
      </Container>
      <Suspense fallback={<ScreenFallback />}>
        <Outlet />
      </Suspense>
      <BottomNavBar />
    </Box>
  );
}
