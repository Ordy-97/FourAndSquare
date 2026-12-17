import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import type { LeagueDivisionId } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { useAccountStore } from '../../account/index.js';
import type { LeagueLocalData } from '../model/schema.js';
import { useLeagueStore } from '../store/leagueStore.js';
import { LeagueDivisionBadge } from './LeagueDivisionBadge.js';

export function isLeagueCardVisible(data: LeagueLocalData): boolean {
  if (!isFeatureEnabled('league') || !isFeatureEnabled('account')) return false;
  const dash = data.cachedDashboard;
  return data.hasPlayedWeek || Boolean(dash?.hasPlayedWeek) || Boolean(dash?.pendingResult);
}

function LeagueCardSummary({
  division,
  subtitle,
}: {
  readonly division: LeagueDivisionId;
  readonly subtitle: string;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
      <EmojiEventsOutlinedIcon color="primary" />
      <Box sx={{ minWidth: 0 }}>
        <Stack direction="row" spacing={1} alignItems="center">
          <Typography variant="subtitle2" fontWeight={800}>
            {t('league.title')}
          </Typography>
          <LeagueDivisionBadge division={division} size="small" />
        </Stack>
        <Typography variant="caption" color="text.secondary" noWrap>
          {subtitle}
        </Typography>
      </Box>
    </Box>
  );
}

export function LeagueAccessCard(): ReactNode {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const data = useLeagueStore((s) => s.data);
  const sessionId = useAccountStore((s) => s.session?.userId ?? null);
  if (!isLeagueCardVisible(data)) return null;

  const dash = data.cachedDashboard;
  const division = dash?.division ?? data.division;
  const me = dash?.group?.members.find((m) => m.playerId === sessionId);
  const divLabel = t(`league.divisions.${division}`);
  const subtitle = me
    ? t('league.cardSubtitle', { division: divLabel, points: me.points })
    : t('league.cardSubtitleNoPoints', { division: divLabel });

  return (
    <Paper sx={{ p: 1.75 }} data-testid="league-access-card">
      <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1.5}>
        <LeagueCardSummary division={division} subtitle={subtitle} />
        <Button
          variant="contained"
          size="small"
          onClick={() => void navigate('/league')}
          data-testid="league-open-btn"
          sx={{ minHeight: 44, whiteSpace: 'nowrap' }}
        >
          {t('league.openButton')}
        </Button>
      </Stack>
    </Paper>
  );
}
