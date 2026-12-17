import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';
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

export function LeagueStatusAlerts(p: {
  readonly offline: boolean;
  readonly showLoadError: boolean;
  readonly onRetry: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <>
      {p.offline && <Alert severity="info">{t('league.offlineHint')}</Alert>}
      {p.showLoadError && (
        <Alert
          severity="warning"
          action={
            <Button size="small" onClick={p.onRetry}>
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

function LeagueNoticeCard(p: {
  readonly testId: string;
  readonly title: string;
  readonly hint: string;
  readonly primaryAction?: ReactNode;
  readonly onSwitchToDaily?: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Paper sx={{ p: 3, textAlign: 'center' }} data-testid={p.testId}>
      <Typography variant="subtitle1" fontWeight={800}>
        {p.title}
      </Typography>
      <Typography variant="body2" color="text.secondary" mt={0.75} mb={2}>
        {p.hint}
      </Typography>
      <Stack direction="row" spacing={1} justifyContent="center" flexWrap="wrap">
        {p.primaryAction}
        {p.onSwitchToDaily && (
          <Button
            variant={p.primaryAction ? 'outlined' : 'contained'}
            onClick={p.onSwitchToDaily}
            data-testid="league-goto-daily-btn"
          >
            {t('league.viewDailyLeaderboardCta')}
          </Button>
        )}
      </Stack>
    </Paper>
  );
}

function LeagueSmallGroupSection(p: {
  readonly dashboard: LeagueDashboard;
  readonly sessionId: string | null;
  readonly onSwitchToDaily?: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Stack spacing={1.5} data-testid="league-soon-notice">
      <Alert
        severity="info"
        action={
          p.onSwitchToDaily && (
            <Button size="small" onClick={p.onSwitchToDaily} data-testid="league-goto-daily-btn">
              {t('league.tabs.daily')}
            </Button>
          )
        }
      >
        {t('league.friendsHint')}{' '}
        {p.dashboard.group
          ? t('league.smallGroupNotice', { points: LEAGUE_SMALL_GROUP_PROMOTION_POINTS })
          : ''}
      </Alert>
      <Typography variant="subtitle2" fontWeight={800}>
        {t('league.friendsTitle')}
      </Typography>
      <LeagueLeaderboardList
        members={p.dashboard.friendsLeaderboard}
        division={p.dashboard.division}
        currentPlayerId={p.sessionId}
        showZones={false}
      />
    </Stack>
  );
}

export function LeagueBody(p: {
  readonly dashboard: LeagueDashboard | null;
  readonly sessionId: string | null;
  readonly onSwitchToDaily?: () => void;
}): ReactNode {
  const { t } = useTranslation();
  const navigate = useNavigate();
  if (!p.dashboard) {
    if (p.sessionId) return null;
    return (
      <LeagueNoticeCard
        testId="league-unlinked-state"
        title={t('league.signInForLeagueTitle')}
        hint={t('league.signInForLeagueHint')}
        primaryAction={
          <Button variant="contained" onClick={() => void navigate('/settings')}>
            {t('league.signInCta')}
          </Button>
        }
        onSwitchToDaily={p.onSwitchToDaily}
      />
    );
  }
  const group = p.dashboard.group;
  if (!group && p.dashboard.friendsLeaderboard.length <= 1) {
    return (
      <LeagueNoticeCard
        testId="league-empty-state"
        title={t('league.emptyGroupTitle')}
        hint={t('league.emptyGroupHint')}
        onSwitchToDaily={p.onSwitchToDaily}
      />
    );
  }
  if (!group || group.memberCount < LEAGUE_SMALL_GROUP_MIN_MEMBERS) {
    return (
      <LeagueSmallGroupSection
        dashboard={p.dashboard}
        sessionId={p.sessionId}
        onSwitchToDaily={p.onSwitchToDaily}
      />
    );
  }
  return (
    <LeagueLeaderboardList
      members={group.members}
      division={p.dashboard.division}
      currentPlayerId={p.sessionId}
      showZones
    />
  );
}
