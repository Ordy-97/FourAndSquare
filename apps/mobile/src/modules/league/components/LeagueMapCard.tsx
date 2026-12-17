import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import type { LeagueDivisionId } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import { useAccountStore } from '../../account/index.js';
import { useLeagueStore } from '../store/leagueStore.js';
import { isLeagueCardVisible } from './LeagueAccessCard.js';
import { LeagueDivisionBadge } from './LeagueDivisionBadge.js';

const PAVE_CARD_SX = {
  width: 70,
  borderRadius: '14px',
  bgcolor: 'background.paper',
  border: '1.5px solid',
  borderColor: 'divider',
  borderBottomWidth: '3.5px',
  boxShadow: 2,
  display: 'inline-flex',
  flexDirection: 'column',
  alignItems: 'center',
  overflow: 'hidden',
} as const;

const PAVE_TOP_SX = {
  width: '100%',
  py: 0.65,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 0.35,
} as const;

const PAVE_FOOTER_SX = {
  width: '100%',
  px: 0.5,
  py: 0.4,
  bgcolor: 'primary.main',
  color: 'primary.contrastText',
  textAlign: 'center',
} as const;

function LeaguePaveFace({
  division,
  footerText,
}: {
  readonly division: LeagueDivisionId;
  readonly footerText: string;
}): ReactNode {
  return (
    <Box sx={PAVE_CARD_SX} data-testid="league-open-btn">
      <Box sx={PAVE_TOP_SX}>
        <EmojiEventsOutlinedIcon sx={{ fontSize: 18 }} color="primary" />
        <LeagueDivisionBadge division={division} size="small" />
      </Box>
      <Box sx={PAVE_FOOTER_SX}>
        <Typography
          variant="caption"
          sx={{ fontWeight: 800, fontSize: '0.66rem', lineHeight: 1.15, display: 'block' }}
          noWrap
        >
          {footerText}
        </Typography>
      </Box>
    </Box>
  );
}

export function LeagueMapCard(): ReactNode {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const data = useLeagueStore((s) => s.data);
  const sessionId = useAccountStore((s) => s.session?.userId ?? null);
  if (!isLeagueCardVisible(data)) return null;

  const dash = data.cachedDashboard;
  const division = dash?.division ?? data.division;
  const me = dash?.group?.members.find((m) => m.playerId === sessionId);
  const divLabel = t(`league.divisions.${division}`);
  const footerText = me ? `${me.points} pts` : divLabel;

  return (
    <ButtonBase
      onClick={(e) => {
        e.stopPropagation();
        void navigate('/league');
      }}
      data-testid="league-access-card"
      data-tour="map-league-card"
      aria-label={`${t('league.title')} · ${divLabel}`}
      sx={{ minWidth: 44, minHeight: 44, borderRadius: '14px', display: 'inline-flex' }}
    >
      <LeaguePaveFace division={division} footerText={footerText} />
    </ButtonBase>
  );
}
