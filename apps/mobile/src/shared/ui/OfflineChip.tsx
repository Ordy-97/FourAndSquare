import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Tooltip from '@mui/material/Tooltip';
import WifiOffOutlinedIcon from '@mui/icons-material/WifiOffOutlined';
import { useTranslation } from 'react-i18next';

interface OfflineChipProps {
  readonly label?: string;
  readonly size?: 'small' | 'medium';
  readonly compact?: boolean;
}

function CompactOfflineIcon({ label }: { readonly label: string }): ReactNode {
  return (
    <Tooltip title={label} arrow>
      <Box
        component="span"
        role="status"
        aria-label={label}
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: { xs: 24, sm: 28 },
          height: { xs: 24, sm: 28 },
          borderRadius: 999,
          border: 1,
          borderColor: 'divider',
          bgcolor: 'background.paper',
          color: 'text.secondary',
          flexShrink: 0,
        }}
      >
        <WifiOffOutlinedIcon sx={{ fontSize: { xs: 14, sm: 16 } }} />
      </Box>
    </Tooltip>
  );
}

export function OfflineChip({
  label,
  size = 'small',
  compact = false,
}: OfflineChipProps): ReactNode {
  const { t } = useTranslation();
  const displayLabel = label ?? t('common.offline');

  if (compact) {
    return <CompactOfflineIcon label={displayLabel} />;
  }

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
