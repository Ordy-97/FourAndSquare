import { useEffect, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { Logo } from '../../shared/ui/index.js';
import {
  STARTUP_SPLASH_DURATION_MS,
  hasStartupSplashShown,
  isStartupSplashBypassedInDev,
  markStartupSplashShown,
} from '../../shared/startup/index.js';

const SPLASH_CONTAINER_SX = {
  width: '100%',
  minHeight: '100dvh',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  bgcolor: 'background.default',
  userSelect: 'none',
  p: 2,
  animation: 'appStartupFadeIn 600ms cubic-bezier(0.2, 0.9, 0.3, 1) both',
  '@keyframes appStartupFadeIn': {
    '0%': { opacity: 0, transform: 'scale(0.92)' },
    '100%': { opacity: 1, transform: 'scale(1)' },
  },
  '@media (prefers-reduced-motion: reduce)': {
    animation: 'none',
  },
} as const;

const SPLASH_TITLE_SX = {
  fontWeight: 900,
  fontFamily: 'Outfit, sans-serif',
  color: 'primary.main',
  letterSpacing: '-0.5px',
  textAlign: 'center',
} as const;

function StartupSplashView(): ReactNode {
  return (
    <Box data-testid="app-startup-splash" sx={SPLASH_CONTAINER_SX}>
      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'center' }}>
        <Logo size={104} />
      </Box>
      <Typography variant="h3" component="h1" sx={SPLASH_TITLE_SX}>
        FourAndSquare
      </Typography>
    </Box>
  );
}

export function AppStartupSplashGate({ children }: { readonly children: ReactNode }): ReactNode {
  const [ready, setReady] = useState(
    () => hasStartupSplashShown() || isStartupSplashBypassedInDev(),
  );

  useEffect(() => {
    if (ready) {
      markStartupSplashShown();
      return;
    }
    const timer = window.setTimeout(() => {
      markStartupSplashShown();
      setReady(true);
    }, STARTUP_SPLASH_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [ready]);

  return ready ? children : <StartupSplashView />;
}
