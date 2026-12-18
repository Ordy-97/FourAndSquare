import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import { useTranslation } from 'react-i18next';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { useAccountStore } from '../../account/index.js';
import { useLeagueStore } from '../store/leagueStore.js';

const PAVE_CARD_SX = {
  width: 70,
  borderRadius: '14px',
  background: 'var(--fas-league-pave-bg)',
  border: '1.5px solid var(--fas-league-pave-border)',
  boxShadow: 'var(--fas-league-pave-shadow)',
  display: 'inline-flex',
  flexDirection: 'column',
  alignItems: 'center',
  overflow: 'hidden',
  transition: 'transform 120ms ease, box-shadow 120ms ease',
  '&:active': {
    transform: 'translateY(3px)',
    boxShadow: 'var(--fas-league-pave-shadow-active)',
  },
} as const;

const PAVE_TOP_SX = {
  width: '100%',
  py: 0.75,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
} as const;

const PAVE_FOOTER_SX = {
  width: '100%',
  px: 0.5,
  py: 0.4,
  background: 'var(--fas-league-pave-footer-bg)',
  color: 'var(--fas-league-pave-footer-text)',
  textAlign: 'center',
} as const;

function LeaguePaveFace({ footerText }: { readonly footerText: string }): ReactNode {
  return (
    <Box sx={PAVE_CARD_SX} data-testid="league-open-btn">
      <Box sx={PAVE_TOP_SX}>
        <EmojiEventsOutlinedIcon sx={{ fontSize: 22, color: 'var(--fas-league-pave-accent)' }} />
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
  if (!isFeatureEnabled('league')) return null;

  const dash = data.cachedDashboard;
  const division = dash?.division ?? data.division;
  const me = dash?.group?.members.find((m) => m.playerId === sessionId);
  const footerText = data.hasPlayedWeek && me ? `${me.points} pts` : t('league.paveLabel');

  return (
    <ButtonBase
      onClick={(e) => {
        e.stopPropagation();
        void navigate('/league');
      }}
      data-testid="league-access-card"
      data-tour="map-league-card"
      aria-label={`${t('league.rankingsTitle')} · ${t(`league.divisions.${division}`)}`}
      sx={{ minWidth: 44, minHeight: 44, borderRadius: '14px', display: 'inline-flex' }}
    >
      <LeaguePaveFace footerText={footerText} />
    </ButtonBase>
  );
}
