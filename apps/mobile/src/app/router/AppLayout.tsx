import { Suspense, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Container from '@mui/material/Container';
import { Outlet, useLocation } from 'react-router';
import { EconomyBar } from '../../modules/economy/index.js';
import { OfflineChip } from '../../shared/ui/OfflineChip.js';
import { TopStatusBar } from '../../shared/ui/TopStatusBar.js';
import { BottomNavBar } from './BottomNavBar.js';

function ScreenFallback(): ReactNode {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '60vh',
      }}
    >
      <CircularProgress size={32} />
    </Box>
  );
}

function StickyTopBar(): ReactNode {
  return (
    <Container
      maxWidth="md"
      disableGutters
      sx={{
        position: 'sticky',
        top: 0,
        zIndex: 1100,
        px: { xs: 1, sm: 2 },
        pt: { xs: 0.5, sm: 1 },
      }}
    >
      <TopStatusBar>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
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

const getOutletSx = (isPlayScreen: boolean) => ({
  flex: 1,
  minHeight: 0,
  display: 'flex',
  flexDirection: 'column' as const,
  overflow: isPlayScreen ? 'hidden' : 'visible',
  animation: 'screenFadeIn 240ms cubic-bezier(0.2, 0.9, 0.3, 1) both',
  '@keyframes screenFadeIn': {
    '0%': { opacity: 0, transform: 'translateY(6px)' },
    '100%': { opacity: 1, transform: 'translateY(0)' },
  },
  '@media (prefers-reduced-motion: reduce)': {
    animation: 'none',
  },
});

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
      <Box key={location.pathname} sx={getOutletSx(isPlayScreen)}>
        <Suspense fallback={<ScreenFallback />}>
          <Outlet />
        </Suspense>
      </Box>
      <BottomNavBar />
    </Box>
  );
}
