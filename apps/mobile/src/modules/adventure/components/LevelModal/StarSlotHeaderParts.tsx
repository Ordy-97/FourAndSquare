import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TouchAppOutlinedIcon from '@mui/icons-material/TouchAppOutlined';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import { MascotAvatar } from '../../../../shared/ui/MascotAvatar/index.js';

export const SLOTS_GRID_SX = {
  display: 'grid',
  gridTemplateColumns: 'repeat(3, 1fr)',
  gap: 1,
  mb: 2,
} as const;

const STAR_TEXT_SX = {
  fontSize: '11px',
  lineHeight: 1.2,
  color: 'text.secondary',
  fontWeight: 500,
  maxWidth: '100%',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};

export function StarColumn({
  text,
  star,
}: {
  readonly text: string;
  readonly star: number;
}): ReactNode {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
      data-testid={`star-criterion-${star}`}
    >
      <StarBorderIcon sx={{ fontSize: 28, color: 'text.secondary', mb: 0.5 }} />
      <Typography variant="caption" noWrap sx={STAR_TEXT_SX}>
        {text}
      </Typography>
    </Box>
  );
}

export function StarSlotsHeader({
  title,
  hint,
  showMascot,
}: {
  readonly title: string;
  readonly hint: string;
  readonly showMascot: boolean;
}): ReactNode {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.75 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
        {showMascot && (
          <MascotAvatar expression="point" size={30} testId="discovery-star-slots-mascot" />
        )}
        <Typography
          variant="overline"
          sx={{
            fontSize: '10.5px',
            fontWeight: 800,
            letterSpacing: '0.07em',
            color: 'text.secondary',
            lineHeight: 1,
          }}
        >
          {title}
        </Typography>
      </Box>
      <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.4, color: 'primary.main' }}>
        <TouchAppOutlinedIcon sx={{ fontSize: 13 }} />
        <Typography variant="caption" sx={{ fontSize: '10.5px', fontWeight: 700, lineHeight: 1 }}>
          {hint}
        </Typography>
      </Box>
    </Box>
  );
}
