import { lazy, type ReactNode } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router';
import { isFeatureEnabled } from '../../shared/config/index.js';
import { useEconomy } from '../../modules/economy/index.js';
import { AppLayout } from './AppLayout.js';
import { ProfileRoute } from './ProfileRoute.js';
import { usePreloadSecondaryRoutes } from './usePreloadSecondaryRoutes.js';

const MapScreen = lazy(() =>
  import('../../modules/adventure/index.js').then((m) => ({ default: m.MapScreen })),
);
const DailyChallengeScreen = lazy(() =>
  import('../../modules/daily/index.js').then((m) => ({ default: m.DailyChallengeScreen })),
);
const AdventurePlayScreen = lazy(() =>
  import('../../modules/adventure/index.js').then((m) => ({ default: m.AdventurePlayScreen })),
);
const FirstLaunchSplashScreen = lazy(() =>
  import('../../modules/adventure/index.js').then((m) => ({ default: m.FirstLaunchSplashScreen })),
);
const ArenaScreen = lazy(() =>
  import('../../modules/arena/index.js').then((m) => ({ default: m.ArenaScreen })),
);
const ArenaPlayScreen = lazy(() =>
  import('../../modules/arena/index.js').then((m) => ({ default: m.ArenaPlayScreen })),
);
const LoungeScreen = lazy(() =>
  import('../../modules/salon/index.js').then((m) => ({ default: m.SalonScreen })),
);
const SeasonScreen = lazy(() =>
  import('../../modules/season/index.js').then((m) => ({ default: m.SeasonScreen })),
);
const ShopScreen = lazy(() =>
  import('../../modules/shop/index.js').then((m) => ({ default: m.ShopScreen })),
);
const ShopLockedView = lazy(() =>
  import('../../modules/shop/index.js').then((m) => ({ default: m.ShopLockedView })),
);
const SettingsScreen = lazy(() =>
  import('../../modules/settings/index.js').then((m) => ({ default: m.SettingsScreen })),
);
const PrivacyPolicyScreen = lazy(() =>
  import('../../modules/settings/index.js').then((m) => ({ default: m.PrivacyPolicyScreen })),
);
const ThemeDevScreen = lazy(() =>
  import('../../modules/theme-dev/index.js').then((m) => ({ default: m.ThemeDevScreen })),
);
const BoardPlaygroundScreen = lazy(() =>
  import('../../modules/board/index.js').then((m) => ({ default: m.BoardPlaygroundScreen })),
);
const DevStatsScreen = lazy(() =>
  import('../../modules/adventure/index.js').then((m) => ({ default: m.DevStatsScreen })),
);
const CarnetScreen = lazy(() =>
  import('../../modules/motifs/index.js').then((m) => ({ default: m.CarnetScreen })),
);
const SanctuaryRoute = lazy(() =>
  import('./SanctuaryRoute.js').then((m) => ({ default: m.SanctuaryRoute })),
);
const LeagueScreen = lazy(() =>
  import('../../modules/league/index.js').then((m) => ({ default: m.LeagueScreen })),
);
const AuthCallbackScreen = lazy(() =>
  import('../../modules/account/index.js').then((m) => ({ default: m.AuthCallbackScreen })),
);
const RewardsRoute = lazy(() =>
  import('./RewardsRoute.js').then((m) => ({ default: m.RewardsRoute })),
);
const QuestsRoute = lazy(() =>
  import('./QuestsRoute.js').then((m) => ({ default: m.QuestsRoute })),
);
const ChestOpenScreen = lazy(() =>
  import('../../modules/rewards/index.js').then((m) => ({ default: m.ChestOpenScreen })),
);

function ChestOpenRoute(): ReactNode {
  return isFeatureEnabled('rewards') ? <ChestOpenScreen /> : <Navigate to="/" replace />;
}

function CarnetRoute(): ReactNode {
  return isFeatureEnabled('motifs') ? <CarnetScreen /> : <Navigate to="/" replace />;
}

function LeagueRoute(): ReactNode {
  return isFeatureEnabled('league') ? <LeagueScreen /> : <Navigate to="/" replace />;
}

function ShopRoute(): ReactNode {
  const { isShopUnlocked, isLoaded } = useEconomy();
  if (!isLoaded) return null;
  if (isShopUnlocked) {
    return <ShopScreen />;
  }
  return <ShopLockedView />;
}

function ArenaLegacyRedirect(): ReactNode {
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  if (params.has('join') && !params.has('tab')) {
    params.set('tab', 'arena');
    return <Navigate to={`/online?${params.toString()}`} replace />;
  }
  return <Navigate to={`/online${search}`} replace />;
}

function renderDevRoutes(): ReactNode {
  if (!import.meta.env.DEV) return null;
  return (
    <>
      <Route path="/dev/season" element={<SeasonScreen />} />
      <Route path="/dev/shop" element={<ShopScreen isDevPreview />} />
      <Route path="/dev/board" element={<BoardPlaygroundScreen />} />
      <Route path="/dev/stats" element={<DevStatsScreen />} />
    </>
  );
}

export function AppRouter(): ReactNode {
  usePreloadSecondaryRoutes();
  return (
    <HashRouter>
      <Routes>
        <Route path="/first-launch" element={<FirstLaunchSplashScreen />} />
        <Route path="/auth/callback" element={<AuthCallbackScreen />} />
        <Route element={<AppLayout />}>
          <Route path="/" element={<MapScreen />} />
          <Route path="/map" element={<Navigate to="/" replace />} />
          <Route path="/adventure" element={<Navigate to="/" replace />} />
          <Route path="/adventure/play/:levelId" element={<AdventurePlayScreen />} />
          <Route path="/daily" element={<DailyChallengeScreen />} />
          <Route path="/carnet" element={<CarnetRoute />} />
          <Route path="/league" element={<LeagueRoute />} />
          <Route path="/rewards" element={<RewardsRoute />} />
          <Route path="/rewards/open/:chestId" element={<ChestOpenRoute />} />
          <Route path="/quests" element={<QuestsRoute />} />
          <Route path="/profile" element={<ProfileRoute />} />
          <Route path="/sanctuary/:chapterId" element={<SanctuaryRoute />} />
          <Route path="/online" element={<ArenaScreen />} />
          <Route path="/arena" element={<ArenaLegacyRedirect />} />
          <Route path="/arena/play/:code" element={<ArenaPlayScreen />} />
          <Route path="/lounge" element={<LoungeScreen />} />
          <Route path="/salon" element={<Navigate to="/lounge" replace />} />
          {/* Release 1: Accès Saison masqué (prévu en Release 2) */}
          <Route path="/season" element={<Navigate to="/" replace />} />
          <Route path="/shop" element={<ShopRoute />} />
          <Route path="/settings" element={<SettingsScreen />} />
          <Route path="/parametres" element={<Navigate to="/settings" replace />} />
          <Route path="/privacy" element={<PrivacyPolicyScreen />} />
          <Route path="/confidentialite" element={<Navigate to="/privacy" replace />} />
          <Route path="/theme" element={<ThemeDevScreen />} />
          {renderDevRoutes()}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
