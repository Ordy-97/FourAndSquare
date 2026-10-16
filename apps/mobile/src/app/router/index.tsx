import type { ReactNode } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router';
import { AppLayout } from './AppLayout.js';
import { MapScreen } from '../../modules/campaign/index.js';
import { ArenaScreen } from '../../modules/arena/index.js';
import { LoungeScreen } from '../../modules/lounge/index.js';
import { SeasonScreen } from '../../modules/season/index.js';
import { ShopScreen } from '../../modules/shop/index.js';
import { ThemeDevScreen } from '../../modules/theme-dev/index.js';

export function AppRouter(): ReactNode {
  return (
    <HashRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<MapScreen />} />
          <Route path="/map" element={<Navigate to="/" replace />} />
          <Route path="/arena" element={<ArenaScreen />} />
          <Route path="/lounge" element={<LoungeScreen />} />
          <Route path="/season" element={<SeasonScreen />} />
          <Route path="/shop" element={<ShopScreen />} />
          <Route path="/theme" element={<ThemeDevScreen />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}

export { BottomNavBar } from './BottomNavBar.js';
export { AppLayout } from './AppLayout.js';
