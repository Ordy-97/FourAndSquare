import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import { useTranslation } from 'react-i18next';
import type { AdventureLevel } from '../../model/types.js';
import { describeObjectiveShort } from '../../services/objectiveShort.js';

export function LevelModalObjectiveBox({ level }: { readonly level: AdventureLevel }): ReactNode {
  const { t } = useTranslation();
  const shortDesc = describeObjectiveShort(level.config);
  const text = t(shortDesc.translationKey, shortDesc.params);
  return (
    <Box
      data-testid="level-modal-objective"
      sx={{
        bgcolor: (theme) => alpha(theme.palette.primary.main, 0.1),
        borderRadius: '12px',
        py: '10px',
        px: '14px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 1,
        mb: 2,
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
  );
}
