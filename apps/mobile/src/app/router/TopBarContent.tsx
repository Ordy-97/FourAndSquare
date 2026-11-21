import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import { EconomyBar } from '../../modules/economy/index.js';
import { Logo } from '../../shared/ui/index.js';
import { OfflineChip } from '../../shared/ui/OfflineChip.js';

export interface TopBarActionsProps {
  readonly isSettings: boolean;
  readonly onOpenSettings: () => void;
  readonly label: string;
}

export function TopBarActions({
  isSettings,
  onOpenSettings,
  label,
}: TopBarActionsProps): ReactNode {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: { xs: 0.25, sm: 0.5 },
        flexShrink: 0,
      }}
    >
      <OfflineChip compact />
      {!isSettings && (
        <IconButton
          size="small"
          onClick={onOpenSettings}
          aria-label={label}
          data-testid="top-bar-settings-button"
          sx={{
            color: 'text.secondary',
            p: { xs: 0.25, sm: 0.5 },
            minWidth: { xs: 26, sm: 32 },
            minHeight: { xs: 26, sm: 32 },
          }}
        >
          <SettingsOutlinedIcon sx={{ fontSize: { xs: 18, sm: 20 } }} />
        </IconButton>
      )}
    </Box>
  );
}

export function TopBarBrand({
  onNavigateHome,
}: {
  readonly onNavigateHome: () => void;
}): ReactNode {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: { xs: 0.25, sm: 0.5 },
        flex: 1,
        minWidth: 0,
      }}
    >
      <IconButton
        size="small"
        onClick={onNavigateHome}
        aria-label="FourAndSquare"
        data-testid="app-global-logo"
        sx={{
          p: { xs: 0.15, sm: 0.25 },
          minWidth: { xs: 26, sm: 32 },
          minHeight: { xs: 26, sm: 32 },
          flexShrink: 0,
        }}
      >
        <Logo size={24} />
      </IconButton>
      <EconomyBar />
    </Box>
  );
}
