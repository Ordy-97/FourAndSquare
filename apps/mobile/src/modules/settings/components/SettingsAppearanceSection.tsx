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

const TOGGLE_BTN_SX = {
  minHeight: 44,
  gap: 0.75,
  textTransform: 'none',
  fontWeight: 600,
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
    <Card variant="outlined" sx={{ borderRadius: 2 }}>
      <CardContent sx={{ p: { xs: 1.5, sm: 2 }, '&:last-child': { pb: 2 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
          <DarkModeOutlinedIcon color="primary" fontSize="small" />
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            {t('settings.appearance.title')}
          </Typography>
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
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
