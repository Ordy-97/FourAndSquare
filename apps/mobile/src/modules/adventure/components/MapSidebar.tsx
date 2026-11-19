import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Fade from '@mui/material/Fade';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import Tooltip from '@mui/material/Tooltip';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import CardGiftcardOutlinedIcon from '@mui/icons-material/CardGiftcardOutlined';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useEconomy } from '../../economy/index.js';
import { CHIP_CONTAINER_SX, SIDEBAR_SX, SOON_CHIP_SX } from './mapSidebarStyles.js';

interface SidebarItemProps {
  readonly title: string;
  readonly icon: ReactNode;
  readonly onClick: () => void;
}

function SidebarItem({ title, icon, onClick }: SidebarItemProps): ReactNode {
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

function useComingSoonChip(delayMs = 2400) {
  const [showSoon, setShowSoon] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  const trigger = useCallback(() => {
    setShowSoon(true);
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = window.setTimeout(() => {
      setShowSoon(false);
      timeoutRef.current = null;
    }, delayMs);
  }, [delayMs]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    };
  }, []);

  return { showSoon, trigger };
}

function SidebarSoonChip({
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

function MapShopSidebarItem(): ReactNode {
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

export interface MapSidebarProps {
  readonly isShopUnlocked?: boolean;
}

export function MapSidebar({ isShopUnlocked }: MapSidebarProps): ReactNode {
  const { t } = useTranslation();
  const economy = useEconomy();
  const { showSoon, trigger } = useComingSoonChip();
  const shopActive = isShopUnlocked ?? economy.isShopUnlocked;

  return (
    <Paper elevation={2} sx={SIDEBAR_SX} onClick={trigger} data-testid="map-sidebar">
      <SidebarSoonChip showSoon={showSoon} label={t('adventure.sidebar.availableSoon')} />
      {shopActive && <MapShopSidebarItem />}
      <SidebarItem
        title={t('adventure.sidebar.starChest')}
        icon={<Inventory2OutlinedIcon fontSize="small" />}
        onClick={trigger}
      />
      <SidebarItem
        title={t('adventure.sidebar.missions')}
        icon={<AssignmentOutlinedIcon fontSize="small" />}
        onClick={trigger}
      />
      <SidebarItem
        title={t('adventure.sidebar.dailyGift')}
        icon={<CardGiftcardOutlinedIcon fontSize="small" />}
        onClick={trigger}
      />
    </Paper>
  );
}
