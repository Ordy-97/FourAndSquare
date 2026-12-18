import type { ReactNode } from 'react';
import Chip from '@mui/material/Chip';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import LinearScaleIcon from '@mui/icons-material/LinearScale';
import TurnRightIcon from '@mui/icons-material/TurnRight';
import CropSquareIcon from '@mui/icons-material/CropSquare';
import GridOnIcon from '@mui/icons-material/GridOn';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import type { LeagueDivisionId } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';

function renderDivisionIcon(division: LeagueDivisionId): ReactNode {
  switch (division) {
    case 'point':
      return <FiberManualRecordIcon fontSize="small" />;
    case 'segment':
      return <LinearScaleIcon fontSize="small" />;
    case 'coin':
      return <TurnRightIcon fontSize="small" />;
    case 'carre':
      return <CropSquareIcon fontSize="small" />;
    case 'grille':
      return <GridOnIcon fontSize="small" />;
    case 'maitre':
      return <EmojiEventsIcon fontSize="small" />;
  }
}

export function LeagueDivisionBadge({
  division,
  size = 'medium',
}: {
  readonly division: LeagueDivisionId;
  readonly size?: 'small' | 'medium';
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Chip
      size={size}
      color={division === 'maitre' ? 'warning' : 'primary'}
      icon={<span>{renderDivisionIcon(division)}</span>}
      label={t(`league.divisions.${division}`)}
      data-testid={`league-division-badge-${division}`}
      sx={{ fontWeight: 800 }}
    />
  );
}
