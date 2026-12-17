import { useEffect, type ReactNode } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import { getParisWeekInfo } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import { AppScreen } from '../../../shared/ui/index.js';
import { useAccountStore } from '../../account/index.js';
import type { LeagueDashboard } from '../model/schema.js';
import { useLeagueStore } from '../store/leagueStore.js';
import { DailyLeaderboardTab } from './DailyLeaderboardTab.js';
import { LeagueHeaderBar } from './LeagueHeaderBar.js';
import { LeagueBody, LeagueStatusAlerts } from './LeagueScreenParts.js';

type RankingsTab = 'league' | 'daily';

function LeagueWeeklyPanel(p: {
  readonly dashboard: LeagueDashboard | null;
  readonly sessionId: string | null;
  readonly isLoading: boolean;
  readonly hasError: boolean;
  readonly offline: boolean;
  readonly onRetry: () => void;
  readonly onSwitchToDaily: () => void;
}): ReactNode {
  const showLoader = p.isLoading && !p.dashboard && Boolean(p.sessionId);
  return (
    <>
      <LeagueStatusAlerts
        offline={p.offline}
        showLoadError={p.hasError && !p.dashboard && Boolean(p.sessionId)}
        onRetry={p.onRetry}
      />
      {showLoader ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
          <CircularProgress />
        </Box>
      ) : (
        <LeagueBody
          dashboard={p.dashboard}
          sessionId={p.sessionId}
          onSwitchToDaily={p.onSwitchToDaily}
        />
      )}
    </>
  );
}

function RankingsTabsBar({
  activeTab,
  onChange,
}: {
  readonly activeTab: RankingsTab;
  readonly onChange: (next: RankingsTab) => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Tabs
      value={activeTab}
      onChange={(_, val: RankingsTab) => onChange(val)}
      variant="fullWidth"
      data-testid="rankings-tabs"
    >
      <Tab value="league" label={t('league.tabs.league')} data-testid="rankings-tab-league" />
      <Tab value="daily" label={t('league.tabs.daily')} data-testid="rankings-tab-daily" />
    </Tabs>
  );
}

export function LeagueScreen(): ReactNode {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab: RankingsTab = searchParams.get('tab') === 'daily' ? 'daily' : 'league';
  const { data, isLoading, hasError, load, refreshDashboard } = useLeagueStore();
  const sessionId = useAccountStore((s) => s.session?.userId ?? null);
  const offline = typeof navigator !== 'undefined' && navigator.onLine === false;

  useEffect(() => {
    void load();
  }, [load]);

  const setTab = (next: RankingsTab) =>
    setSearchParams(next === 'daily' ? { tab: 'daily' } : {}, { replace: true });
  const dashboard = data.cachedDashboard;
  const endsAt = dashboard?.week.endsAt ?? getParisWeekInfo(Date.now()).endsAtIso;

  return (
    <AppScreen>
      <Stack spacing={2} pb={3} data-testid="league-screen">
        <LeagueHeaderBar
          endsAt={endsAt}
          division={dashboard?.division ?? data.division}
          onBack={() => void navigate(-1)}
        />
        <RankingsTabsBar activeTab={activeTab} onChange={setTab} />
        {activeTab === 'daily' ? (
          <DailyLeaderboardTab />
        ) : (
          <LeagueWeeklyPanel
            dashboard={dashboard}
            sessionId={sessionId}
            isLoading={isLoading}
            hasError={hasError}
            offline={offline}
            onRetry={() => void refreshDashboard()}
            onSwitchToDaily={() => setTab('daily')}
          />
        )}
      </Stack>
    </AppScreen>
  );
}
