import type { ReactNode } from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Box from '@mui/material/Box';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import SettingsBrightnessOutlinedIcon from '@mui/icons-material/SettingsBrightnessOutlined';
import { useTranslation } from 'react-i18next';
import { useSettingsStore } from '../store/settingsStore.js';
import type { ThemeMode } from '../model/types.js';
import {
  SETTINGS_CARD_STACK_SX,
  SETTINGS_CARD_SX,
  SETTINGS_DESC_SX,
  SETTINGS_TITLE_SX,
} from './settingsLayoutSx.js';

const TOGGLE_BTN_SX = {
  minHeight: 44,
  py: 0.5,
  px: 1,
  gap: 0.5,
  textTransform: 'none',
  fontWeight: 600,
  fontSize: '0.8rem',
} as const;

function ThemeModeToggleGroup({
  themeMode,
  label,
  onChange,
}: {
  readonly themeMode: ThemeMode;
  readonly label: string;
  readonly onChange: (_: unknown, nextVal: ThemeMode | null) => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <ToggleButtonGroup
      value={themeMode}
      exclusive
      onChange={onChange}
      aria-label={label}
      fullWidth
      size="small"
    >
      <ToggleButton value="system" data-testid="settings-theme-system" sx={TOGGLE_BTN_SX}>
        <SettingsBrightnessOutlinedIcon fontSize="small" />
        {t('settings.appearance.system')}
      </ToggleButton>
      <ToggleButton value="light" data-testid="settings-theme-light" sx={TOGGLE_BTN_SX}>
        <LightModeOutlinedIcon fontSize="small" />
        {t('settings.appearance.light')}
      </ToggleButton>
      <ToggleButton value="dark" data-testid="settings-theme-dark" sx={TOGGLE_BTN_SX}>
        <DarkModeOutlinedIcon fontSize="small" />
        {t('settings.appearance.dark')}
      </ToggleButton>
    </ToggleButtonGroup>
  );
}

export function SettingsAppearanceSection(): ReactNode {
  const { t } = useTranslation();
  const themeMode = useSettingsStore((s) => s.themeMode);
  const setThemeMode = useSettingsStore((s) => s.setThemeMode);

  const handleChange = (_: unknown, nextVal: ThemeMode | null) => {
    if (nextVal) void setThemeMode(nextVal);
  };

  return (
    <Card variant="outlined" sx={SETTINGS_CARD_SX}>
      <CardContent sx={SETTINGS_CARD_STACK_SX}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <DarkModeOutlinedIcon color="primary" fontSize="small" />
          <Typography variant="subtitle1" sx={SETTINGS_TITLE_SX}>
            {t('settings.appearance.title')}
          </Typography>
        </Box>
        <Typography variant="caption" color="text.secondary" sx={SETTINGS_DESC_SX}>
          {t('settings.appearance.select')}
        </Typography>
        <ThemeModeToggleGroup
          themeMode={themeMode}
          label={t('settings.appearance.title')}
          onChange={handleChange}
        />
      </CardContent>
    </Card>
  );
}
