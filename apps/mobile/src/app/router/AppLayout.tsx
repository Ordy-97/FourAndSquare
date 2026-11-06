import { Suspense, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Container from '@mui/material/Container';
import IconButton from '@mui/material/IconButton';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import { Outlet, useLocation, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { EconomyBar } from '../../modules/economy/index.js';
import { Logo } from '../../shared/ui/index.js';
import { OfflineChip } from '../../shared/ui/OfflineChip.js';
import { TopStatusBar } from '../../shared/ui/TopStatusBar.js';
import { BottomNavBar } from './BottomNavBar.js';

function ScreenFallback(): ReactNode {
  return (
    <Box
      sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}
    >
      <CircularProgress size={32} />
    </Box>
  );
}

interface TopBarActionsProps {
  readonly isSettings: boolean;
  readonly onOpenSettings: () => void;
  readonly label: string;
}

function TopBarActions({ isSettings, onOpenSettings, label }: TopBarActionsProps): ReactNode {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
      <OfflineChip compact />
      {!isSettings && (
        <IconButton
          size="small"
          onClick={onOpenSettings}
          aria-label={label}
          data-testid="top-bar-settings-button"
          sx={{ color: 'text.secondary', p: 0.5, minWidth: 32, minHeight: 32 }}
        >
          <SettingsOutlinedIcon fontSize="small" />
        </IconButton>
      )}
    </Box>
  );
}

function TopBarBrand({ onNavigateHome }: { readonly onNavigateHome: () => void }): ReactNode {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flex: 1, minWidth: 0 }}>
      <IconButton
        size="small"
        onClick={onNavigateHome}
        aria-label="FourAndSquare"
        data-testid="app-global-logo"
        sx={{ p: 0.25, minWidth: 32, minHeight: 32, flexShrink: 0 }}
      >
        <Logo size={28} />
      </IconButton>
      <EconomyBar />
    </Box>
  );
}

function StickyTopBar(): ReactNode {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const isSettings = location.pathname === '/settings';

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
            gap: 0.5,
          }}
        >
          <TopBarBrand onNavigateHome={() => void navigate('/')} />
          <TopBarActions
            isSettings={isSettings}
            onOpenSettings={() => void navigate('/settings')}
            label={t('settings.title')}
          />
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
