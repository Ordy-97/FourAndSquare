import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useTranslation } from 'react-i18next';
import type { AdventureLevel } from '../model/types.js';

export interface PlayHeaderProps {
  readonly level: AdventureLevel;
  readonly onBack: () => void;
  readonly activePlayer: string;
}

export function PlayHeader({ level, onBack, activePlayer }: PlayHeaderProps): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <IconButton onClick={onBack} size="small" aria-label={t('adventure.backToMap')}>
          <ArrowBackIcon />
        </IconButton>
        <Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
            {t('adventure.levelTitle', { number: level.number })}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {t(level.nameKey)}
          </Typography>
        </Box>
      </Box>
      <Chip
        size="small"
        color={level.config.only || activePlayer === 'player1' ? 'primary' : 'secondary'}
        label={level.config.only ? 'Solo' : activePlayer === 'player1' ? t('board.player1') : 'IA'}
      />
    </Box>
  );
}
