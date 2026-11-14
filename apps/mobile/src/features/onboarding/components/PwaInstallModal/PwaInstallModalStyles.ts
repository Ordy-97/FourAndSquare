import type { ComponentType } from 'react';
import type { SvgIconProps } from '@mui/material/SvgIcon';
import OfflineBoltIcon from '@mui/icons-material/OfflineBolt';
import NotificationsIcon from '@mui/icons-material/Notifications';
import SpeedIcon from '@mui/icons-material/Speed';

export interface PerkItem {
  readonly Icon: ComponentType<SvgIconProps>;
  readonly labelKey: string;
  readonly fallback: string;
}

export const PERKS: readonly PerkItem[] = [
  {
    Icon: OfflineBoltIcon,
    labelKey: 'pwa.modal.perkOffline',
    fallback: 'Hors ligne',
  },
  {
    Icon: NotificationsIcon,
    labelKey: 'pwa.modal.perkReminders',
    fallback: 'Rappels',
  },
  {
    Icon: SpeedIcon,
    labelKey: 'pwa.modal.perkSpeed',
    fallback: 'Plus rapide',
  },
];

export const LOGO_SX = {
  width: 56,
  height: 56,
  borderRadius: '12px',
  display: 'block',
  mx: 'auto',
  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.12)',
};

export const PERKS_ROW_SX = {
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  gap: 2,
  my: 2,
};

export const PERK_BOX_SX = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  flex: 1,
  gap: 0.5,
};
