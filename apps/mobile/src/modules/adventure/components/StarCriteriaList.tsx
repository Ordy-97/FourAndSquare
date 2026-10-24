import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import StarIcon from '@mui/icons-material/Star';
import { useTranslation } from 'react-i18next';
import type { AdventureLevel } from '../model/types.js';

function formatStarText(
  t: (key: string, options?: Record<string, unknown>) => string,
  starLevel: 2 | 3,
  stars?: AdventureLevel['config']['stars'],
): string {
  if (!stars) {
    return t(
      starLevel === 2 ? 'adventure.criteria.star2Default' : 'adventure.criteria.star3Default',
    );
  }
  const val = starLevel === 2 ? stars.two : stars.three;
  if (stars.metric === 'seconds') {
    return t(
      starLevel === 2 ? 'adventure.criteria.star2Seconds' : 'adventure.criteria.star3Seconds',
      {
        seconds: val,
      },
    );
  }
  if (stars.metric === 'margin') {
    return t(
      starLevel === 2 ? 'adventure.criteria.star2Margin' : 'adventure.criteria.star3Margin',
      {
        margin: val,
      },
    );
  }
  return t(starLevel === 2 ? 'adventure.criteria.star2Moves' : 'adventure.criteria.star3Moves', {
    coups: val,
  });
}

export function StarCriteriaList({ level }: { readonly level: AdventureLevel }): ReactNode {
  const { t } = useTranslation();
  const { stars } = level.config;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75, my: 1.5 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <StarIcon sx={{ color: 'warning.main', fontSize: 18 }} />
        <Typography variant="body2">{t('adventure.criteria.star1')}</Typography>
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Box sx={{ display: 'flex' }}>
          <StarIcon sx={{ color: 'warning.main', fontSize: 18 }} />
          <StarIcon sx={{ color: 'warning.main', fontSize: 18 }} />
        </Box>
        <Typography variant="body2">{formatStarText(t, 2, stars)}</Typography>
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Box sx={{ display: 'flex' }}>
          <StarIcon sx={{ color: 'warning.main', fontSize: 18 }} />
          <StarIcon sx={{ color: 'warning.main', fontSize: 18 }} />
          <StarIcon sx={{ color: 'warning.main', fontSize: 18 }} />
        </Box>
        <Typography variant="body2">{formatStarText(t, 3, stars)}</Typography>
      </Box>
    </Box>
  );
}
