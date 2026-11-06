import type { ReactNode } from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Box from '@mui/material/Box';
import TranslateOutlinedIcon from '@mui/icons-material/TranslateOutlined';
import { useTranslation } from 'react-i18next';
import { useSettingsStore } from '../store/settingsStore.js';
import type { SupportedLanguage } from '../model/types.js';

export function SettingsLanguageSection(): ReactNode {
  const { t } = useTranslation();
  const language = useSettingsStore((s) => s.language);
  const setLanguage = useSettingsStore((s) => s.setLanguage);

  const handleChange = (_: unknown, nextVal: SupportedLanguage | null) => {
    if (nextVal) {
      void setLanguage(nextVal);
    }
  };

  return (
    <Card variant="outlined" sx={{ borderRadius: 2 }}>
      <CardContent sx={{ p: { xs: 1.5, sm: 2 }, '&:last-child': { pb: 2 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
          <TranslateOutlinedIcon color="primary" fontSize="small" />
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            {t('settings.language.title')}
          </Typography>
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
          {t('settings.language.select')}
        </Typography>
        <ToggleButtonGroup
          value={language}
          exclusive
          onChange={handleChange}
          aria-label={t('settings.language.title')}
          fullWidth
          size="small"
        >
          <ToggleButton value="fr" data-testid="settings-lang-fr">
            {t('settings.language.fr')}
          </ToggleButton>
          <ToggleButton value="en" data-testid="settings-lang-en">
            {t('settings.language.en')}
          </ToggleButton>
        </ToggleButtonGroup>
      </CardContent>
    </Card>
  );
}
