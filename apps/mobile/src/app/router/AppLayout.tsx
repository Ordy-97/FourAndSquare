import { Suspense, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Container from '@mui/material/Container';
import { Outlet, useLocation, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { PwaInstallDialog, usePwaInstall } from '../../shared/pwa/index.js';
import { PushNotificationPromptOverlay } from '../../modules/notifications/index.js';
import { useFeedbackQueueBootstrap } from '../../modules/feedback/index.js';
import { TopStatusBar } from '../../shared/ui/TopStatusBar.js';
import { BottomNavBar } from './BottomNavBar.js';
import { TopBarActions, TopBarBrand } from './TopBarContent.js';

function ScreenFallback(): ReactNode {
  return (
    <Box
      sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}
    >
      <CircularProgress size={32} />
    </Box>
  );
}

const STICKY_TOP_BOX_SX = {
  position: 'sticky' as const,
  top: 0,
  zIndex: 1100,
  bgcolor: 'background.default',
  pt: 'calc(var(--safe-area-top, env(safe-area-inset-top, 0px)) + 6px)',
};

const TOP_BAR_INNER_SX = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  width: '100%',
  gap: { xs: 0.25, sm: 0.5 },
  flexWrap: 'nowrap' as const,
};

function StickyTopBar(): ReactNode {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const isSettings = location.pathname === '/settings';

  return (
    <Box sx={STICKY_TOP_BOX_SX}>
      <Container maxWidth="md" disableGutters sx={{ px: { xs: 0.5, sm: 2 } }}>
        <TopStatusBar>
          <Box sx={TOP_BAR_INNER_SX}>
            <TopBarBrand onNavigateHome={() => void navigate('/')} />
            <TopBarActions
              isSettings={isSettings}
              onOpenSettings={() => void navigate('/settings')}
              label={t('settings.title')}
            />
          </Box>
        </TopStatusBar>
      </Container>
    </Box>
  );
}

const getOutletSx = (isPlayScreen: boolean) => ({
  flex: 1,
  minHeight: 0,
  display: 'flex',
  flexDirection: 'column' as const,
  overflow: isPlayScreen ? 'hidden' : 'visible',
  animation: 'screenFadeIn 200ms ease-out',
  '@keyframes screenFadeIn': {
    '0%': { opacity: 0 },
    '100%': { opacity: 1 },
  },
  '@media (prefers-reduced-motion: reduce)': {
    animation: 'none',
  },
});

export function AppLayout(): ReactNode {
  useFeedbackQueueBootstrap();
  const location = useLocation();
  const isPlayScreen =
    location.pathname.startsWith('/adventure/play') || location.pathname.startsWith('/arena/play');
  const pwa = usePwaInstall();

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
      <PwaInstallDialog
        open={pwa.isGuideOpen}
        onClose={pwa.closeGuide}
        platform={pwa.platform}
        canPromptNative={pwa.canPromptNative}
        onPromptNative={() => void pwa.promptInstall()}
      />
      <PushNotificationPromptOverlay />
    </Box>
  );
}
