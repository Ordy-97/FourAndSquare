import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import { useTranslation } from 'react-i18next';
import type { AdventureLevel } from '../../model/types.js';
import { hasGoldScoring } from '../../services/describeShortPuzzle.js';
import { describeObjectiveShort } from '../../services/objectiveShort.js';

function GoldObjectiveNote({ text }: { readonly text: string }): ReactNode {
  return (
    <Box
      data-testid="level-modal-gold-note"
      sx={{ mt: 0.75, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5 }}
    >
      <AutoAwesomeIcon sx={{ fontSize: 15, color: 'warning.main' }} />
      <Typography variant="caption" sx={{ fontWeight: 700, color: 'warning.main' }}>
        {text}
      </Typography>
    </Box>
  );
}

export function LevelModalObjectiveBox({ level }: { readonly level: AdventureLevel }): ReactNode {
  const { t } = useTranslation();
  const shortDesc = describeObjectiveShort(level.config);
  const text = t(shortDesc.translationKey, shortDesc.params);
  return (
    <Box sx={{ mb: 2 }}>
      <Box
        data-testid="level-modal-objective"
        sx={{
          bgcolor: 'rgb(var(--mui-palette-primary-mainChannel) / 0.12)',
          borderRadius: '12px',
          py: '10px',
          px: '14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 1,
        }}
      >
        <EmojiEventsIcon sx={{ fontSize: 18, color: 'primary.main', flexShrink: 0 }} />
        <Typography
          variant="body2"
          noWrap
          data-testid="objective-pill"
          sx={{
            fontWeight: 600,
            color: 'text.primary',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {text}
        </Typography>
      </Box>
      {hasGoldScoring(level.config) && (
        <GoldObjectiveNote text={t('adventure.objectivesShort.goldBonusNote')} />
      )}
    </Box>
  );
}
