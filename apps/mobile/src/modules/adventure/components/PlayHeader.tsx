import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useTranslation } from 'react-i18next';
import type { AdventureLevel } from '../model/types.js';
import { GuidedStageIndicator, type GuidedStageIndicatorProps } from './GuidedStageIndicator.js';

export interface PlayHeaderProps {
  readonly level: AdventureLevel;
  readonly onBack: () => void;
  readonly guidedProgress?: GuidedStageIndicatorProps | null;
}

export function PlayHeader({ level, onBack, guidedProgress }: PlayHeaderProps): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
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
      {guidedProgress ? (
        <GuidedStageIndicator {...guidedProgress} />
      ) : (
        level.config.only && <Chip size="small" color="primary" label="Solo" />
      )}
    </Box>
  );
}
