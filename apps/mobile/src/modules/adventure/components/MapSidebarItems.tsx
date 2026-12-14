import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Fade from '@mui/material/Fade';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useDiscoveryStore } from '../../discovery/index.js';
import { useResultSequenceStore } from '../store/resultSequenceStore.js';
import { CHIP_CONTAINER_SX, SOON_CHIP_SX } from './mapSidebarStyles.js';

export function SidebarItem({
  title,
  icon,
  onClick,
}: {
  readonly title: string;
  readonly icon: ReactNode;
  readonly onClick: () => void;
}): ReactNode {
  return (
    <Tooltip title={`${title} (Release 2)`} placement="left" arrow>
      <IconButton
        size="small"
        aria-label={title}
        aria-disabled="true"
        onClick={onClick}
        sx={{ opacity: 0.55, '&:hover': { opacity: 0.85 }, minWidth: 32, minHeight: 32 }}
      >
        {icon}
      </IconButton>
    </Tooltip>
  );
}

export function SidebarSoonChip({
  showSoon,
  label,
}: {
  readonly showSoon: boolean;
  readonly label: string;
}): ReactNode {
  if (!showSoon) return null;
  return (
    <Fade in={showSoon}>
      <Box sx={CHIP_CONTAINER_SX}>
        <Chip
          variant="outlined"
          icon={<AccessTimeIcon sx={{ fontSize: 13, color: 'text.disabled' }} />}
          label={label}
          size="small"
          data-testid="map-sidebar-soon-chip"
          sx={SOON_CHIP_SX}
        />
      </Box>
    </Fade>
  );
}

export function MapShopSidebarItem(): ReactNode {
  const { t } = useTranslation();
  const navigate = useNavigate();
  return (
    <Tooltip title={t('shop.title')} placement="left" arrow>
      <IconButton
        size="small"
        aria-label={t('shop.title')}
        onClick={(e) => {
          e.stopPropagation();
          void navigate('/shop');
        }}
        data-testid="map-shop-button"
        sx={{ color: 'primary.main', minWidth: 32, minHeight: 32 }}
      >
        <StorefrontOutlinedIcon fontSize="small" />
      </IconButton>
    </Tooltip>
  );
}

export function MapCarnetSidebarItem(): ReactNode {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isFirstMotif = useDiscoveryStore((s) => s.activeDiscovery?.id === 'firstMotif');
  const isImpactReady = useDiscoveryStore((s) => s.isImpactReady);
  const isSeqAbsorbing = useResultSequenceStore((s) => Boolean(s.isMotifAbsorbing));
  const swell = (isFirstMotif && isImpactReady) || isSeqAbsorbing;
  return (
    <Tooltip title={t('motifs.title')} placement="left" arrow>
      <IconButton
        size="small"
        aria-label={t('motifs.title')}
        onClick={(e) => {
          e.stopPropagation();
          void navigate('/carnet');
        }}
        data-testid="map-carnet-button"
        data-discovery-bounce={isFirstMotif ? 'firstMotif' : undefined}
        data-motif-absorb={swell ? 'true' : undefined}
        sx={{
          color: 'primary.main',
          minWidth: 32,
          minHeight: 32,
          '@keyframes carnetAbsorbSwell': {
            '0%': { transform: 'scale(1)' },
            '38%': { transform: 'scale(1.38)' },
            '72%': { transform: 'scale(0.95)' },
            '100%': { transform: 'scale(1)' },
          },
          animation: swell ? 'carnetAbsorbSwell 0.52s cubic-bezier(0.22, 1, 0.36, 1)' : 'none',
          boxShadow: swell ? '0 0 0 3px var(--mui-palette-primary-main)' : 'none',
          '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
        }}
      >
        <MenuBookOutlinedIcon fontSize="small" />
      </IconButton>
    </Tooltip>
  );
}
