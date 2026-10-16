import type { ReactNode } from 'react';
import Chip from '@mui/material/Chip';
import WifiOffOutlinedIcon from '@mui/icons-material/WifiOffOutlined';
import { useTranslation } from 'react-i18next';

interface OfflineChipProps {
  readonly label?: string;
  readonly size?: 'small' | 'medium';
}

export function OfflineChip({ label, size = 'small' }: OfflineChipProps): ReactNode {
  const { t } = useTranslation();
  const displayLabel = label ?? t('common.offline');

  return (
    <Chip
      size={size}
      variant="outlined"
      icon={<WifiOffOutlinedIcon fontSize="small" />}
      label={displayLabel}
      sx={{
        borderColor: 'divider',
        color: 'text.secondary',
        bgcolor: 'background.paper',
        fontSize: '0.75rem',
        fontWeight: 500,
        '& .MuiChip-icon': {
          color: 'text.secondary',
        },
      }}
    />
  );
}
