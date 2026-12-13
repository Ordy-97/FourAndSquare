import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import Paper from '@mui/material/Paper';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import CardGiftcardOutlinedIcon from '@mui/icons-material/CardGiftcardOutlined';
import { useTranslation } from 'react-i18next';
import { useEconomy } from '../../economy/index.js';
import { useMotifs } from '../../motifs/index.js';
import {
  MapCarnetSidebarItem,
  MapShopSidebarItem,
  SidebarItem,
  SidebarSoonChip,
} from './MapSidebarItems.js';
import { SIDEBAR_SX } from './mapSidebarStyles.js';

function useComingSoonChip(delayMs = 2400) {
  const [showSoon, setShowSoon] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  const trigger = useCallback(() => {
    setShowSoon(true);
    if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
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

export interface MapSidebarProps {
  readonly isShopUnlocked?: boolean;
}

export function MapSidebar({ isShopUnlocked }: MapSidebarProps): ReactNode {
  const { t } = useTranslation();
  const economy = useEconomy();
  const { hasDiscoveredAny } = useMotifs();
  const { showSoon, trigger } = useComingSoonChip();
  const shopActive = isShopUnlocked ?? economy.isShopUnlocked;

  return (
    <Paper elevation={2} sx={SIDEBAR_SX} onClick={trigger} data-testid="map-sidebar">
      <SidebarSoonChip showSoon={showSoon} label={t('adventure.sidebar.availableSoon')} />
      {hasDiscoveredAny && <MapCarnetSidebarItem />}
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
