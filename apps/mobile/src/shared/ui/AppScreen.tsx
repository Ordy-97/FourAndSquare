import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import type { SxProps, Theme } from '@mui/material/styles';
import { TopStatusBar } from './TopStatusBar.js';

interface AppScreenProps {
  readonly children: ReactNode;
  readonly showStatusBar?: boolean;
  readonly statusBarContent?: ReactNode;
  readonly contentPadding?: number;
}

const rootSx: SxProps<Theme> = {
  width: '100%',
  height: '100dvh',
  minHeight: '100dvh',
  bgcolor: 'background.default',
  color: 'text.primary',
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
};

const containerSx: SxProps<Theme> = {
  flex: 1,
  height: '100%',
  minHeight: 0,
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  maxWidth: { xs: '100%', sm: 440 },
  minWidth: 360,
  mx: 'auto',
  position: 'relative',
};

export function AppScreen({
  children,
  showStatusBar = false,
  statusBarContent,
  contentPadding = 2,
}: AppScreenProps): ReactNode {
  return (
    <Box sx={rootSx}>
      <Container maxWidth="xs" disableGutters sx={containerSx}>
        {showStatusBar ? <TopStatusBar>{statusBarContent}</TopStatusBar> : null}
        <Box
          component="main"
          sx={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            minHeight: 0,
            p: contentPadding,
            pb: 'var(--bottom-nav-actual-height, var(--bottom-nav-total-height, calc(var(--bottom-nav-height, 64px) + env(safe-area-inset-bottom, 0px) + 4px)))',
            overflowY: 'auto',
          }}
        >
          {children}
        </Box>
      </Container>
    </Box>
  );
}
