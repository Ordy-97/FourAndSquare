import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import CheckIcon from '@mui/icons-material/Check';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { buildQuestsView } from '../services/index.js';
import { useRewardsStore } from '../store/index.js';

const WIDGET_CARD_SX = {
  position: 'relative',
  width: 70,
  borderRadius: '14px',
  bgcolor: 'background.paper',
  border: '1.5px solid',
  borderColor: 'primary.light',
  boxShadow: 'var(--fas-rewards-card-shadow)',
  display: 'inline-flex',
  flexDirection: 'column',
  alignItems: 'center',
  overflow: 'visible',
} as const;

const FOOTER_SX = {
  width: '100%',
  px: 0.5,
  py: 0.4,
  bgcolor: 'var(--fas-rewards-primary-bg)',
  color: 'var(--fas-rewards-white)',
  borderRadius: '0 0 12px 12px',
  textAlign: 'center',
} as const;

const BADGE_SX = {
  position: 'absolute',
  top: -6,
  right: -6,
  minWidth: 20,
  height: 20,
  px: 0.5,
  borderRadius: '999px',
  bgcolor: 'var(--fas-rewards-badge-red)',
  color: 'var(--fas-rewards-badge-text)',
  fontSize: '0.68rem',
  fontWeight: 800,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
} as const;

function QuestsRing({
  completed,
  total,
}: {
  readonly completed: number;
  readonly total: number;
}): ReactNode {
  const ratio = total > 0 ? Math.min(1, completed / total) : 0;
  const r = 13;
  const circumference = 2 * Math.PI * r;
  return (
    <Box
      sx={{
        position: 'relative',
        width: 32,
        height: 32,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
        <circle
          cx="16"
          cy="16"
          r={r}
          fill="none"
          stroke="var(--fas-rewards-ring-track)"
          strokeWidth="3.2"
        />
        <circle
          cx="16"
          cy="16"
          r={r}
          fill="none"
          stroke="var(--fas-rewards-primary-bg)"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - ratio)}
          transform="rotate(-90 16 16)"
        />
      </svg>
      <CheckIcon sx={{ position: 'absolute', fontSize: 15, color: 'primary.main' }} />
    </Box>
  );
}

export function MapQuestsWidget(): ReactNode {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const quests = useRewardsStore((s) => s.quests);
  if (!isFeatureEnabled('rewards')) return null;

  const view = buildQuestsView(quests);
  const total = Math.max(3, view.items.length);
  return (
    <ButtonBase
      onClick={(e) => {
        e.stopPropagation();
        void navigate('/quests');
      }}
      data-testid="map-quests-widget"
      aria-label={`${t('rewards.quests.title')} ${view.completedCount}/${total}`}
      sx={{ minWidth: 44, minHeight: 44, borderRadius: '14px', display: 'inline-flex' }}
    >
      <Box sx={WIDGET_CARD_SX}>
        {view.claimableCount > 0 ? (
          <Box data-testid="map-quests-badge" sx={BADGE_SX}>
            {view.claimableCount}
          </Box>
        ) : null}
        <Box
          sx={{
            py: 0.65,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 0.2,
          }}
        >
          <QuestsRing completed={view.completedCount} total={total} />
          <Typography
            variant="caption"
            sx={{ fontWeight: 800, fontSize: '0.72rem', lineHeight: 1.1 }}
          >
            {view.completedCount}/{total}
          </Typography>
        </Box>
        <Box sx={FOOTER_SX}>
          <Typography
            variant="caption"
            sx={{ fontWeight: 800, fontSize: '0.66rem', lineHeight: 1.15 }}
            noWrap
          >
            {t('rewards.quests.widgetLabel')}
          </Typography>
        </Box>
      </Box>
    </ButtonBase>
  );
}
