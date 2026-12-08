import { Suspense, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Container from '@mui/material/Container';
import { Outlet, useLocation, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { hasValidPendingInviteRoom } from '../../shared/invite/index.js';
import { isNativePlatform } from '../../shared/platform/index.js';
import { PwaInstallDialog, usePwaInstall } from '../../shared/pwa/index.js';
import { PushNotificationPromptOverlay } from '../../modules/notifications/index.js';
import { useFeedbackQueueBootstrap } from '../../modules/feedback/index.js';
import {
  InstallTransferCodeBox,
  SaveTransferOverlays,
  generateSaveTransferCode,
  useSaveTransferBootstrap,
} from '../../modules/save-transfer/index.js';
import { TopStatusBar } from '../../shared/ui/TopStatusBar.js';
import { AppNativeBridge } from '../native/AppNativeBridge.js';
import { BottomNavBar } from './BottomNavBar.js';
import { TopBarActions, TopBarBrand } from './TopBarContent.js';
import { usePendingInviteRedirect } from './usePendingInviteRedirect.js';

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

function AppOverlays({
  pwa,
  suppressPwa,
}: {
  readonly pwa: ReturnType<typeof usePwaInstall>;
  readonly suppressPwa: boolean;
}): ReactNode {
  const openGuide = pwa.isGuideOpen && !suppressPwa;
  return (
    <>
      <BottomNavBar />
      <PwaInstallDialog
        open={openGuide}
        onClose={pwa.closeGuide}
        platform={pwa.platform}
        canPromptNative={pwa.canPromptNative}
        onPromptNative={() => void pwa.promptInstall()}
        transferCodeSlot={<InstallTransferCodeBox open={openGuide} />}
      />
      <SaveTransferOverlays />
      <PushNotificationPromptOverlay />
      <AppNativeBridge />
    </>
  );
}

function isPwaSuppressedPath(pathname: string): boolean {
  return (
    isNativePlatform() ||
    hasValidPendingInviteRoom() ||
    pathname.startsWith('/online') ||
    pathname.startsWith('/arena')
  );
}

export function AppLayout(): ReactNode {
  useFeedbackQueueBootstrap();
  useSaveTransferBootstrap();
  usePendingInviteRedirect();
  const { pathname } = useLocation();
  const suppressPwa = isPwaSuppressedPath(pathname);
  const isPlayScreen =
    pathname.startsWith('/adventure/play') ||
    pathname.startsWith('/arena/play') ||
    pathname.startsWith('/daily');
  const pwa = usePwaInstall({
    onInstallAccepted: async () => {
      await generateSaveTransferCode('install', true);
    },
  });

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
      <AppOverlays pwa={pwa} suppressPwa={suppressPwa} />
    </Box>
  );
}
