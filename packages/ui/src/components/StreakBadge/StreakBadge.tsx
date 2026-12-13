import type { ReactNode } from 'react';
import Chip from '@mui/material/Chip';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import type { SxProps, Theme } from '@mui/material/styles';

export interface StreakBadgeProps {
  readonly count: number;
  readonly label?: string;
  readonly className?: string;
}

const FIRE_COLOR = '#FF6B35';
const BADGE_BG = 'rgba(255, 107, 53, 0.12)';
const BADGE_BORDER = '1px solid rgba(255, 107, 53, 0.35)';

const CHIP_SX: SxProps<Theme> = {
  bgcolor: BADGE_BG,
  color: 'text.primary',
  border: BADGE_BORDER,
  fontWeight: 700,
  fontSize: '0.85rem',
  height: 32,
  borderRadius: 2,
  '& .MuiChip-icon': {
    color: FIRE_COLOR,
    fontSize: 20,
    ml: 1,
  },
  '& .MuiChip-label': {
    px: 1,
  },
};

export function StreakBadge({ count, label = 'wins', className }: StreakBadgeProps): ReactNode {
  // label is the already-localized unit (e.g. "victoires"); the app passes it.
  return (
    <Chip
      className={className}
      data-testid="streak-badge"
      data-count={count}
      icon={<LocalFireDepartmentIcon />}
      label={`${count} ${label}`}
      sx={CHIP_SX}
    />
  );
}
