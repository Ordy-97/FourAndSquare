import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import { useTranslation } from 'react-i18next';
import type { AdventureLevel } from '../../model/types.js';
import { describeStarCriterionShort } from '../../services/starCriteriaShort.js';

const STAR_TEXT_SX = {
  fontSize: '11px',
  lineHeight: 1.2,
  color: 'text.secondary',
  fontWeight: 500,
  maxWidth: '100%',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};

const STAR_COL_SX = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
};

function StarColumn({ text, star }: { readonly text: string; readonly star: number }): ReactNode {
  return (
    <Box sx={STAR_COL_SX} data-testid={`star-criterion-${star}`}>
      <StarBorderIcon sx={{ fontSize: 28, color: 'text.secondary', mb: 0.5 }} />
      <Typography variant="caption" noWrap sx={STAR_TEXT_SX}>
        {text}
      </Typography>
    </Box>
  );
}

export function LevelModalStarsBlock({ level }: { readonly level: AdventureLevel }): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      data-testid="level-modal-stars"
      sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: 1,
        mb: 2,
        textAlign: 'center',
      }}
    >
      {[1, 2, 3].map((star) => (
        <StarColumn
          key={star}
          star={star}
          text={describeStarCriterionShort(level, star as 1 | 2 | 3, t)}
        />
      ))}
    </Box>
  );
}
