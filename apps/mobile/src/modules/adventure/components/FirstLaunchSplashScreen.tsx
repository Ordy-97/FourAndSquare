import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { Logo } from '../../../shared/ui/index.js';
import { CONTAINER_SX, TITLE_SX } from './FirstLaunchSplashScreenStyles.js';
import { useFirstLaunchSplashController } from './useFirstLaunchSplashController.js';

export interface FirstLaunchSplashScreenProps {
  readonly targetRoute?: string;
}

export function FirstLaunchSplashScreen({
  targetRoute = '/adventure/play/level-1',
}: FirstLaunchSplashScreenProps): ReactNode {
  const c = useFirstLaunchSplashController(targetRoute);
  return (
    <Box data-testid="first-launch-splash" sx={CONTAINER_SX} onClick={c.handleSplashClick}>
      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'center' }}>
        <Logo size={104} />
      </Box>
      <Typography variant="h3" component="h1" sx={TITLE_SX}>
        FourAndSquare
      </Typography>
    </Box>
  );
}
