import type { ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import LeaderboardOutlinedIcon from '@mui/icons-material/LeaderboardOutlined';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import type { DailyLeaderboardResult } from '../services/dailyCommunityService.js';

function LeaderboardIdentityPrompt({
  leaderboard,
  onNavigate,
}: {
  readonly leaderboard: DailyLeaderboardResult;
  readonly onNavigate: (path: string) => void;
}): ReactNode {
  const { t } = useTranslation();
  if (!leaderboard.signedIn) {
    return (
      <Alert
        severity="info"
        sx={{ textAlign: 'left', py: 0.25 }}
        action={
          <Button size="small" onClick={() => onNavigate('/settings')}>
            {t('daily.result.signInBtn')}
          </Button>
        }
      >
        {t('daily.result.signInToRank')}
      </Alert>
    );
  }
  if (!leaderboard.hasPseudo) {
    return (
      <Alert
        severity="info"
        sx={{ textAlign: 'left', py: 0.25 }}
        action={
          <Button size="small" onClick={() => onNavigate('/online')}>
            {t('daily.result.setPseudoBtn')}
          </Button>
        }
      >
        {t('daily.result.setPseudoToRank')}
      </Alert>
    );
  }
  return null;
}

function DailyRankChip({
  leaderboard,
}: {
  readonly leaderboard: DailyLeaderboardResult;
}): ReactNode {
  const { t } = useTranslation();
  if (!leaderboard.me) return null;
  return (
    <Chip
      icon={<LeaderboardOutlinedIcon />}
      color="primary"
      variant="outlined"
      size="small"
      data-testid="daily-rank-chip"
      label={t('daily.result.rankSummary', {
        rank: leaderboard.me.rank,
        total: leaderboard.totalCount,
      })}
      sx={{ alignSelf: 'center', fontWeight: 800 }}
    />
  );
}

export function DailyResultLeaderboardCard({
  leaderboard,
}: {
  readonly leaderboard: DailyLeaderboardResult | null;
}): ReactNode {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const canOpen = isFeatureEnabled('league');
  if (!leaderboard && !canOpen) return null;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75, width: '100%' }}>
      {leaderboard && <DailyRankChip leaderboard={leaderboard} />}
      {leaderboard && (
        <LeaderboardIdentityPrompt leaderboard={leaderboard} onNavigate={(p) => void navigate(p)} />
      )}
      {canOpen && (
        <Button
          size="small"
          variant="text"
          startIcon={<LeaderboardOutlinedIcon />}
          onClick={() => void navigate('/league?tab=daily')}
          data-testid="daily-view-leaderboard-btn"
          sx={{ alignSelf: 'center', minHeight: 36, fontWeight: 700 }}
        >
          {t('daily.result.viewLeaderboardBtn')}
        </Button>
      )}
    </Box>
  );
}
