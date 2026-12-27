import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import { DailyChallengeMapCard } from '../../daily/index.js';
import { LeagueMapCard } from '../../league/index.js';
import { MapQuestsWidget } from '../../rewards/index.js';
import { LEFT_RAIL_SX } from './mapSidebarStyles.js';

export interface MapLeftWidgetsProps {
  readonly hidden?: boolean;
}

export function MapLeftWidgets({ hidden = false }: MapLeftWidgetsProps): ReactNode {
  if (hidden) return null;
  return (
    <Box sx={LEFT_RAIL_SX} data-testid="map-left-widgets">
      <DailyChallengeMapCard inline />
      <LeagueMapCard />
      <MapQuestsWidget />
    </Box>
  );
}
