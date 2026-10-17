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
  minHeight: '100dvh',
  bgcolor: 'background.default',
  color: 'text.primary',
  display: 'flex',
  flexDirection: 'column',
};

const containerSx: SxProps<Theme> = {
  flex: 1,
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
        <Box component="main" sx={{ flex: 1, p: contentPadding, pb: 10, overflowY: 'auto' }}>
          {children}
        </Box>
      </Container>
    </Box>
  );
}
