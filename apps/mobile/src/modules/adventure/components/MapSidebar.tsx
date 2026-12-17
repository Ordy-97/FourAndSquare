import type { ReactNode } from 'react';
import Paper from '@mui/material/Paper';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { useEconomy } from '../../economy/index.js';
import { useMotifs } from '../../motifs/index.js';
import {
  MapCarnetSidebarItem,
  MapSanctuarySidebarItem,
  MapShopSidebarItem,
} from './MapSidebarItems.js';
import { SIDEBAR_SX } from './mapSidebarStyles.js';

export interface MapSidebarProps {
  readonly isShopUnlocked?: boolean;
  readonly activeChapterId?: string | null;
  readonly hidden?: boolean;
}

function buildSidebarChildren(params: {
  readonly sanctuaryChapter: string | null;
  readonly hasDiscoveredAny: boolean;
  readonly shopActive: boolean;
}): readonly ReactNode[] {
  const items: ReactNode[] = [];
  if (params.sanctuaryChapter) {
    items.push(<MapSanctuarySidebarItem key="sanctuary" chapterId={params.sanctuaryChapter} />);
  }
  if (params.hasDiscoveredAny) {
    items.push(<MapCarnetSidebarItem key="carnet" />);
  }
  if (params.shopActive) {
    items.push(<MapShopSidebarItem key="shop" />);
  }
  return items;
}

export function MapSidebar({
  isShopUnlocked,
  activeChapterId = 'chapter-1',
  hidden = false,
}: MapSidebarProps): ReactNode {
  const economy = useEconomy();
  const { hasDiscoveredAny } = useMotifs();
  if (hidden) return null;

  const sanctuaryChapter = isFeatureEnabled('sanctuaries') ? activeChapterId : null;
  const shopActive = isShopUnlocked ?? economy.isShopUnlocked;
  const items = buildSidebarChildren({ sanctuaryChapter, hasDiscoveredAny, shopActive });
  if (items.length === 0) return null;

  return (
    <Paper elevation={0} sx={SIDEBAR_SX} data-testid="map-sidebar">
      {items}
    </Paper>
  );
}
