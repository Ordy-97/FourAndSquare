import { Suspense, useEffect, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { Outlet, useLocation } from 'react-router';
import { hasValidPendingInviteRoom } from '../../shared/invite/index.js';
import { holdOverlaySlotIfFree, releaseOverlaySlot } from '../../shared/lib/overlaySlot.js';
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
import { AccountOverlays, useAccountStore } from '../../modules/account/index.js';
import { useCosmeticsStore } from '../../modules/cosmetics/index.js';
import { LeagueWeekResultDialog, useLeagueStore } from '../../modules/league/index.js';
import { isFeatureEnabled } from '../../shared/config/index.js';
import { AppNativeBridge } from '../native/AppNativeBridge.js';
import { BottomNavBar } from './BottomNavBar.js';
import { StickyTopBar } from './StickyTopBar.js';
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

const getOutletSx = (isPlayScreen: boolean) => ({
  flex: 1,
  minHeight: 0,
  display: 'flex',
  flexDirection: 'column' as const,
  overflow: isPlayScreen ? 'hidden' : 'visible',
});

function AppOverlays({
  pwa,
  suppressPwa,
}: {
  readonly pwa: ReturnType<typeof usePwaInstall>;
  readonly suppressPwa: boolean;
}): ReactNode {
  const openGuide = pwa.isGuideOpen && !suppressPwa;
  useEffect(() => {
    if (openGuide) return holdOverlaySlotIfFree('pwaInstall');
    releaseOverlaySlot('pwaInstall');
    return undefined;
  }, [openGuide]);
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
      <AccountOverlays />
      <LeagueWeekResultDialog />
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

function useAccountAndLeagueBootstrap(): void {
  const accountUserId = useAccountStore((s) => s.session?.userId ?? null);
  useEffect(() => {
    void useAccountStore.getState().bootstrap();
    if (isFeatureEnabled('cosmetics')) {
      void useCosmeticsStore.getState().load();
    }
  }, []);
  useEffect(() => {
    void useLeagueStore.getState().load();
  }, [accountUserId]);
}

function useScrollToTopExceptMap(pathname: string): void {
  useEffect(() => {
    if (pathname === '/') return;
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
    if (typeof document !== 'undefined') {
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
  }, [pathname]);
}

export function AppLayout(): ReactNode {
  useFeedbackQueueBootstrap();
  useSaveTransferBootstrap();
  usePendingInviteRedirect();
  useAccountAndLeagueBootstrap();
  const { pathname } = useLocation();
  useScrollToTopExceptMap(pathname);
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
      <Box sx={getOutletSx(isPlayScreen)}>
        <Suspense fallback={<ScreenFallback />}>
          <Outlet />
        </Suspense>
      </Box>
      <AppOverlays pwa={pwa} suppressPwa={suppressPwa} />
    </Box>
  );
}
