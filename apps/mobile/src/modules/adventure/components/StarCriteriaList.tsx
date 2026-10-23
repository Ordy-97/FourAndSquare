import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import StarIcon from '@mui/icons-material/Star';
import { useTranslation } from 'react-i18next';
import type { AdventureLevel } from '../model/types.js';

export function StarCriteriaList({ level }: { readonly level: AdventureLevel }): ReactNode {
  const { t } = useTranslation();
  const { coup2, coup3, victoryCondition } = level.config;
  const isMaxSquares = victoryCondition === 'maxSquares';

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
        <Typography variant="body2">
          {coup2 > 0
            ? isMaxSquares
              ? t('adventure.criteria.star2Squares', { count: coup2 })
              : t('adventure.criteria.star2Moves', { coups: coup2 })
            : t('adventure.criteria.star2Default')}
        </Typography>
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Box sx={{ display: 'flex' }}>
          <StarIcon sx={{ color: 'warning.main', fontSize: 18 }} />
          <StarIcon sx={{ color: 'warning.main', fontSize: 18 }} />
          <StarIcon sx={{ color: 'warning.main', fontSize: 18 }} />
        </Box>
        <Typography variant="body2">
          {coup3 > 0
            ? isMaxSquares
              ? t('adventure.criteria.star3Squares', { count: coup3 })
              : t('adventure.criteria.star3Moves', { coups: coup3 })
            : t('adventure.criteria.star3Default')}
        </Typography>
      </Box>
    </Box>
  );
}
