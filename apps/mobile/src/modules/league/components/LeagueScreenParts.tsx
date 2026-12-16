import type { ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import {
  LEAGUE_SMALL_GROUP_MIN_MEMBERS,
  LEAGUE_SMALL_GROUP_PROMOTION_POINTS,
} from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import type { LeagueDashboard } from '../model/schema.js';
import { LeagueLeaderboardList } from './LeagueLeaderboardList.js';

export function LeagueStatusAlerts({
  offline,
  showLoadError,
  onRetry,
}: {
  readonly offline: boolean;
  readonly showLoadError: boolean;
  readonly onRetry: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <>
      {offline && <Alert severity="info">{t('league.offlineHint')}</Alert>}
      {showLoadError && (
        <Alert
          severity="warning"
          action={
            <Button size="small" onClick={onRetry}>
              {t('league.retry')}
            </Button>
          }
        >
          {t('league.loadError')}
        </Alert>
      )}
    </>
  );
}

function LeagueSmallGroupSection({
  dashboard,
  sessionId,
}: {
  readonly dashboard: LeagueDashboard;
  readonly sessionId: string | null;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Stack spacing={1.5}>
      <Alert severity="info">
        {t('league.friendsHint')}{' '}
        {dashboard.group
          ? t('league.smallGroupNotice', { points: LEAGUE_SMALL_GROUP_PROMOTION_POINTS })
          : ''}
      </Alert>
      <Typography variant="subtitle2" fontWeight={800}>
        {t('league.friendsTitle')}
      </Typography>
      <LeagueLeaderboardList
        members={dashboard.friendsLeaderboard}
        division={dashboard.division}
        currentPlayerId={sessionId}
        showZones={false}
      />
    </Stack>
  );
}

export function LeagueBody({
  dashboard,
  sessionId,
}: {
  readonly dashboard: LeagueDashboard;
  readonly sessionId: string | null;
}): ReactNode {
  const { t } = useTranslation();
  const group = dashboard.group;
  if (!group && dashboard.friendsLeaderboard.length <= 1) {
    return (
      <Paper sx={{ p: 3, textAlign: 'center' }} data-testid="league-empty-state">
        <Typography variant="subtitle1" fontWeight={800}>
          {t('league.emptyGroupTitle')}
        </Typography>
        <Typography variant="body2" color="text.secondary" mt={0.5}>
          {t('league.emptyGroupHint')}
        </Typography>
      </Paper>
    );
  }
  if (!group || group.memberCount < LEAGUE_SMALL_GROUP_MIN_MEMBERS) {
    return <LeagueSmallGroupSection dashboard={dashboard} sessionId={sessionId} />;
  }
  return (
    <LeagueLeaderboardList
      members={group.members}
      division={dashboard.division}
      currentPlayerId={sessionId}
      showZones
    />
  );
}
