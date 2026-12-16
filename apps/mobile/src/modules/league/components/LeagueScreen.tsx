import { useEffect, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import { getParisWeekInfo } from '@fourandsquare/game-core';
import { AppScreen } from '../../../shared/ui/index.js';
import { useAccountStore } from '../../account/index.js';
import { useLeagueStore } from '../store/leagueStore.js';
import { LeagueHeaderBar } from './LeagueHeaderBar.js';
import { LeagueBody, LeagueStatusAlerts } from './LeagueScreenParts.js';

export function LeagueScreen(): ReactNode {
  const navigate = useNavigate();
  const { data, isLoading, hasError, load, refreshDashboard } = useLeagueStore();
  const sessionId = useAccountStore((s) => s.session?.userId ?? null);
  const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
  useEffect(() => {
    void load();
  }, [load]);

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
        <LeagueStatusAlerts
          offline={offline}
          showLoadError={hasError && !dashboard}
          onRetry={() => void refreshDashboard()}
        />
        {isLoading && !dashboard ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
            <CircularProgress />
          </Box>
        ) : (
          dashboard && <LeagueBody dashboard={dashboard} sessionId={sessionId} />
        )}
      </Stack>
    </AppScreen>
  );
}
