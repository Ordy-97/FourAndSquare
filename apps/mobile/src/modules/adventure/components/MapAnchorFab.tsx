import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Fab from '@mui/material/Fab';
import Tooltip from '@mui/material/Tooltip';
import Zoom from '@mui/material/Zoom';
import AnchorIcon from '@mui/icons-material/Anchor';
import { useTranslation } from 'react-i18next';

export interface MapAnchorFabProps {
  readonly visible: boolean;
  readonly onClick: () => void;
}

export function MapAnchorFab({ visible, onClick }: MapAnchorFabProps): ReactNode {
  const { t } = useTranslation();
  const label = t('adventure.anchor.backToCurrent');

  return (
    <Box
      sx={{
        position: 'fixed',
        bottom: 124,
        right: { xs: 16, sm: 'calc(50% - 220px + 16px)' },
        zIndex: 1040,
        pointerEvents: visible ? 'auto' : 'none',
      }}
    >
      <Zoom in={visible} unmountOnExit>
        <Tooltip title={label} placement="left" arrow>
          <Fab
            size="medium"
            color="secondary"
            onClick={onClick}
            aria-label={label}
            data-testid="map-anchor-fab"
            sx={{
              boxShadow: 3,
              fontWeight: 700,
            }}
          >
            <AnchorIcon fontSize="medium" />
          </Fab>
        </Tooltip>
      </Zoom>
    </Box>
  );
}
