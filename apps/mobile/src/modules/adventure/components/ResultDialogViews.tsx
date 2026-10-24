import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import StarIcon from '@mui/icons-material/Star';
import FavoriteIcon from '@mui/icons-material/Favorite';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import { useTranslation } from 'react-i18next';
import type { AdventureDefeatReason } from '../services/applyLevelResultTypes.js';

export function ResultStars({ stars }: { readonly stars: number }): ReactNode {
  return (
    <Box
      data-testid="result-stars-row"
      sx={{ display: 'flex', gap: 1, justifyContent: 'center', my: 1.5 }}
    >
      {[1, 2, 3].map((index) => {
        const isFilled = index <= stars;
        return (
          <StarIcon
            key={index}
            data-testid={isFilled ? 'star-filled' : 'star-empty'}
            sx={{
              fontSize: 40,
              color: isFilled ? 'warning.main' : 'action.disabled',
              transform: isFilled ? 'scale(1)' : 'scale(0.8)',
              transition: 'transform 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
            }}
          />
        );
      })}
    </Box>
  );
}

function StreakChip({ winStreak }: { readonly winStreak: number }): ReactNode {
  const { t } = useTranslation();
  return (
    <Chip
      data-testid="result-streak-chip"
      icon={<LocalFireDepartmentIcon />}
      label={t('adventure.result.winStreak', { count: winStreak })}
      color="secondary"
      variant="outlined"
      sx={{
        fontWeight: 700,
        animation: 'streakPulse 0.5s ease-in-out',
        '@keyframes streakPulse': {
          '0%': { transform: 'scale(0.92)' },
          '50%': { transform: 'scale(1.15)' },
          '100%': { transform: 'scale(1)' },
        },
      }}
    />
  );
}

export function VictoryBody({
  xp,
  coins,
  winStreak,
}: {
  readonly xp: number;
  readonly coins: number;
  readonly winStreak?: number;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', flexWrap: 'wrap', mt: 1 }}>
      {xp > 0 ? (
        <Chip
          data-testid="result-xp-chip"
          icon={<WorkspacePremiumIcon />}
          label={t('adventure.result.xpGain', { xp })}
          color="primary"
          variant="filled"
        />
      ) : null}
      {coins > 0 ? (
        <Chip
          data-testid="result-coins-pill"
          icon={<MonetizationOnIcon />}
          label={t('adventure.result.coinsGain', { coins })}
          color="warning"
          variant="filled"
        />
      ) : null}
      {winStreak && winStreak > 0 ? <StreakChip winStreak={winStreak} /> : null}
    </Box>
  );
}

export function DefeatBody({
  reason,
  showLifeLoss,
}: {
  readonly reason?: AdventureDefeatReason;
  readonly showLifeLoss: boolean;
}): ReactNode {
  const { t } = useTranslation();
  const reasonKey = reason ?? 'opponentWon';

  return (
    <Box sx={{ textAlign: 'center', py: 1 }}>
      <Typography variant="body1" sx={{ color: 'text.secondary', mb: 1.5 }}>
        {t(`adventure.result.reasons.${reasonKey}`)}
      </Typography>
      {showLifeLoss ? (
        <Chip
          icon={<FavoriteIcon />}
          label={t('adventure.result.lifeLost')}
          color="error"
          variant="outlined"
          sx={{ fontWeight: 700 }}
        />
      ) : null}
    </Box>
  );
}
