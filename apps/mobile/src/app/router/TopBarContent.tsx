import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import { EconomyBar } from '../../modules/economy/index.js';
import { Logo } from '../../shared/ui/index.js';

export interface TopBarActionsProps {
  readonly isSettings: boolean;
  readonly onOpenSettings: () => void;
  readonly label: string;
  readonly streakSlot?: ReactNode;
}

export function TopBarActions({
  isSettings,
  onOpenSettings,
  label,
  streakSlot,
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
      {streakSlot}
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

const BRAND_ROW_SX = {
  display: 'flex',
  alignItems: 'center',
  gap: { xs: 0.25, sm: 0.5 },
  flex: 1,
  minWidth: 0,
} as const;

const LOGO_BTN_SX = {
  p: { xs: 0.15, sm: 0.25 },
  minWidth: { xs: 26, sm: 32 },
  minHeight: { xs: 26, sm: 32 },
  flexShrink: 0,
} as const;

export function TopBarBrand(p: {
  readonly onNavigateHome: () => void;
  readonly onOpenShop: () => void;
  readonly onOpenProfile?: () => void;
  readonly xpFrameColor?: string | null;
  readonly xpFrameIconUrl?: string | null;
}): ReactNode {
  return (
    <Box sx={BRAND_ROW_SX}>
      <IconButton
        size="small"
        onClick={p.onNavigateHome}
        aria-label="FourAndSquare"
        data-testid="app-global-logo"
        sx={LOGO_BTN_SX}
      >
        <Logo size={24} />
      </IconButton>
      <EconomyBar
        onCoinsClick={p.onOpenShop}
        onXpClick={p.onOpenProfile}
        xpFrameColor={p.xpFrameColor}
        xpFrameIconUrl={p.xpFrameIconUrl}
      />
    </Box>
  );
}
