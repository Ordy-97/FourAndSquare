import type { ReactNode } from 'react';
import Typography from '@mui/material/Typography';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Box from '@mui/material/Box';
import TranslateOutlinedIcon from '@mui/icons-material/TranslateOutlined';
import { useTranslation } from 'react-i18next';
import { useSettingsStore } from '../store/settingsStore.js';
import type { SupportedLanguage } from '../model/types.js';
import { SettingsSectionFrame } from './SettingsSectionFrame.js';
import { SETTINGS_DESC_SX, SETTINGS_TITLE_SX } from './settingsLayoutSx.js';

const LANG_BTN_SX = { minHeight: 44, py: 0.5, px: 1, fontSize: '0.82rem' } as const;

function LanguageToggleButtons({
  language,
  label,
  onChange,
}: {
  readonly language: SupportedLanguage;
  readonly label: string;
  readonly onChange: (_: unknown, nextVal: SupportedLanguage | null) => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <ToggleButtonGroup
      value={language}
      exclusive
      onChange={onChange}
      aria-label={label}
      fullWidth
      size="small"
    >
      <ToggleButton value="fr" data-testid="settings-lang-fr" sx={LANG_BTN_SX}>
        {t('settings.language.fr')}
      </ToggleButton>
      <ToggleButton value="en" data-testid="settings-lang-en" sx={LANG_BTN_SX}>
        {t('settings.language.en')}
      </ToggleButton>
    </ToggleButtonGroup>
  );
}

export function SettingsLanguageSection({
  plain = false,
}: {
  readonly plain?: boolean;
} = {}): ReactNode {
  const { t } = useTranslation();
  const language = useSettingsStore((s) => s.language);
  const setLanguage = useSettingsStore((s) => s.setLanguage);

  const handleChange = (_: unknown, nextVal: SupportedLanguage | null) => {
    if (nextVal) void setLanguage(nextVal);
  };

  return (
    <SettingsSectionFrame plain={plain} stack>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <TranslateOutlinedIcon color="primary" fontSize="small" />
        <Typography variant="subtitle1" sx={SETTINGS_TITLE_SX}>
          {t('settings.language.title')}
        </Typography>
      </Box>
      {!plain && (
        <Typography variant="caption" color="text.secondary" sx={SETTINGS_DESC_SX}>
          {t('settings.language.select')}
        </Typography>
      )}
      <LanguageToggleButtons
        language={language}
        label={t('settings.language.title')}
        onChange={handleChange}
      />
    </SettingsSectionFrame>
  );
}
