import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import StarIcon from '@mui/icons-material/Star';
import FavoriteIcon from '@mui/icons-material/Favorite';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import { useTranslation } from 'react-i18next';
import type { AdventureDefeatReason } from '../services/applyLevelResultTypes.js';

export function ResultStars({ stars }: { readonly stars: number }): ReactNode {
  return (
    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', my: 1.5 }}>
      {[1, 2, 3].map((index) => (
        <StarIcon
          key={index}
          sx={{
            fontSize: 40,
            color: index <= stars ? 'warning.main' : 'action.disabled',
          }}
        />
      ))}
    </Box>
  );
}

export function VictoryBody({
  xp,
  coins,
}: {
  readonly xp: number;
  readonly coins: number;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', flexWrap: 'wrap', mt: 1 }}>
      {xp > 0 ? (
        <Chip
          icon={<WorkspacePremiumIcon />}
          label={t('adventure.result.xpGain', { xp })}
          color="primary"
          variant="filled"
        />
      ) : null}
      {coins > 0 ? (
        <Chip
          icon={<MonetizationOnIcon />}
          label={t('adventure.result.coinsGain', { coins })}
          color="warning"
          variant="filled"
        />
      ) : null}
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
