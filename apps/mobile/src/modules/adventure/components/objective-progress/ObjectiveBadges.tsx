import type { ReactNode } from 'react';
import Chip from '@mui/material/Chip';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

export function resolveOutcomeSx(outcome?: 'victory' | 'defeat' | null) {
  if (outcome === 'defeat') {
    return {
      color: 'error.main',
      border: '1px solid',
      borderColor: 'error.main',
      borderRadius: 2,
    };
  }
  if (outcome === 'victory') {
    return {
      color: 'success.main',
      border: '1px solid',
      borderColor: 'success.main',
      borderRadius: 2,
    };
  }
  return {};
}

export function ObjectiveOutcomeBadge({
  outcome,
}: {
  readonly outcome?: 'victory' | 'defeat' | null;
}): ReactNode {
  if (outcome !== 'victory') return null;
  return (
    <Chip
      size="small"
      color="success"
      icon={<CheckCircleIcon />}
      label="✓"
      data-testid="objective-complete-badge"
      sx={{ height: 20, fontWeight: 900, '& .MuiChip-label': { px: 0.5 } }}
    />
  );
}
