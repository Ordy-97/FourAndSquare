import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Fab from '@mui/material/Fab';
import Tooltip from '@mui/material/Tooltip';
import Zoom from '@mui/material/Zoom';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import { useTranslation } from 'react-i18next';

const FAB_BOX_SX = {
  position: 'fixed' as const,
  bottom:
    'var(--map-anchor-bottom, calc(var(--bottom-nav-actual-height, calc(var(--bottom-nav-height, 64px) + env(safe-area-inset-bottom, 0px) + 4px)) + 66px))',
  right: { xs: 16, sm: 'calc(50% - 220px + 16px)' },
  zIndex: 1040,
};

const FAB_BUTTON_SX = {
  boxShadow: 3,
  fontWeight: 700,
};

export interface MapAnchorFabProps {
  readonly visible: boolean;
  readonly direction?: 'up' | 'down';
  readonly onClick: () => void;
}

export function MapAnchorFab({ visible, direction = 'up', onClick }: MapAnchorFabProps): ReactNode {
  const { t } = useTranslation();
  const labelKey =
    direction === 'down' ? 'adventure.anchor.scrollDown' : 'adventure.anchor.scrollUp';
  const label = t(labelKey);
  const Icon = direction === 'down' ? ArrowDownwardIcon : ArrowUpwardIcon;

  return (
    <Box sx={{ ...FAB_BOX_SX, pointerEvents: visible ? 'auto' : 'none' }}>
      <Zoom in={visible} unmountOnExit>
        <Tooltip title={label} placement="left" arrow>
          <Fab
            size="medium"
            color="secondary"
            onClick={onClick}
            aria-label={label}
            data-testid="map-anchor-fab"
            data-direction={direction}
            sx={FAB_BUTTON_SX}
          >
            <Icon fontSize="medium" />
          </Fab>
        </Tooltip>
      </Zoom>
    </Box>
  );
}
