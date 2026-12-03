import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import ReplayIcon from '@mui/icons-material/Replay';
import { useTranslation } from 'react-i18next';
import { HUD_COLORS } from './hudConfig.js';
import { hudSxKeyframes } from './hudKeyframes.js';

export interface PlayerReplayBadgeProps {
  readonly isHuman: boolean;
  readonly testIdPrefix?: string;
}

const fieryBadgeSx = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 0.35,
  px: 0.65,
  py: 0.15,
  borderRadius: 9999,
  background: HUD_COLORS.fieryReplayBg,
  border: `1.2px solid ${HUD_COLORS.goldBorder}`,
  boxShadow: `0 0 6px ${HUD_COLORS.goldGlow}`,
  color: '#ffffff',
  animation: 'hudPulseBounce 0.9s ease-in-out infinite',
  userSelect: 'none',
  flexShrink: 0,
  whiteSpace: 'nowrap',
  ...hudSxKeyframes.pulseBounce,
  '@media (prefers-reduced-motion: reduce)': {
    animation: 'none',
  },
} as const;

const soberBadgeSx = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 0.35,
  px: 0.55,
  py: 0.15,
  borderRadius: 9999,
  bgcolor: HUD_COLORS.soberReplayBg,
  border: '1px solid rgba(255, 255, 255, 0.2)',
  color: 'rgba(255, 255, 255, 0.9)',
  userSelect: 'none',
  flexShrink: 0,
  whiteSpace: 'nowrap',
} as const;

export function PlayerReplayBadge({
  isHuman,
  testIdPrefix = 'salon-hud',
}: PlayerReplayBadgeProps): ReactNode {
  const { t } = useTranslation();

  return (
    <Box sx={isHuman ? fieryBadgeSx : soberBadgeSx} data-testid={`${testIdPrefix}-replay-badge`}>
      <Typography
        variant="caption"
        sx={{
          fontWeight: 900,
          fontSize: '0.55rem',
          letterSpacing: 0.2,
          lineHeight: 1,
          whiteSpace: 'nowrap',
          textTransform: isHuman ? 'uppercase' : 'none',
        }}
        data-testid={`${testIdPrefix}-replay-label`}
      >
        {isHuman ? t('board.replayPillFiery') : t('board.replayPillSober')}
      </Typography>
      <ReplayIcon
        sx={{
          fontSize: 10,
          animation: isHuman ? 'hudRotateIcon 4s linear infinite' : 'none',
          ...hudSxKeyframes.rotateIcon,
          '@media (prefers-reduced-motion: reduce)': {
            animation: 'none',
          },
        }}
      />
    </Box>
  );
}
