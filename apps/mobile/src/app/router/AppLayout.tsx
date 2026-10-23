import { Suspense, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Container from '@mui/material/Container';
import { Outlet, useLocation } from 'react-router';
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

function StickyTopBar(): ReactNode {
  return (
    <Container
      maxWidth="xs"
      disableGutters
      sx={{
        width: '100%',
        maxWidth: { xs: '100%', sm: 440 },
        minWidth: 360,
        mx: 'auto',
        position: 'sticky',
        top: 0,
        zIndex: (theme) => theme.zIndex.appBar,
        bgcolor: 'background.default',
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      <TopStatusBar>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            width: '100%',
            minWidth: 0,
            gap: { xs: 0.5, sm: 0.75 },
          }}
        >
          <EconomyBar />
          <OfflineChip compact />
        </Box>
      </TopStatusBar>
    </Container>
  );
}

export function AppLayout(): ReactNode {
  const location = useLocation();
  const isPlayScreen = location.pathname.startsWith('/adventure/play');

  return (
    <Box
      sx={{
        width: '100%',
        minHeight: '100dvh',
        height: isPlayScreen ? '100dvh' : 'auto',
        overflow: isPlayScreen ? 'hidden' : 'visible',
        bgcolor: 'background.default',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <StickyTopBar />
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          overflow: isPlayScreen ? 'hidden' : 'visible',
        }}
      >
        <Suspense fallback={<ScreenFallback />}>
          <Outlet />
        </Suspense>
      </Box>
      <BottomNavBar />
    </Box>
  );
}
