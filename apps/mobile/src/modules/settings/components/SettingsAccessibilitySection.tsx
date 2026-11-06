import type { ReactNode } from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import List from '@mui/material/List';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import MotionPhotosOffOutlinedIcon from '@mui/icons-material/MotionPhotosOffOutlined';
import { useTranslation } from 'react-i18next';
import { useSettingsStore } from '../store/settingsStore.js';
import { SettingsSwitchItem } from './SettingsSwitchItem.js';

export function SettingsAccessibilitySection(): ReactNode {
  const { t } = useTranslation();
  const colorBlindMode = useSettingsStore((s) => s.colorBlindMode);
  const reduceMotion = useSettingsStore((s) => s.reduceMotion);
  const toggleColorBlindMode = useSettingsStore((s) => s.toggleColorBlindMode);
  const toggleReduceMotion = useSettingsStore((s) => s.toggleReduceMotion);

  return (
    <Card variant="outlined" sx={{ borderRadius: 2 }}>
      <CardContent sx={{ p: { xs: 1.5, sm: 2 }, '&:last-child': { pb: 2 } }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
          {t('settings.accessibility.title')}
        </Typography>
        <List disablePadding>
          <SettingsSwitchItem
            title={t('settings.accessibility.colorBlind')}
            description={t('settings.accessibility.colorBlindDesc')}
            checked={colorBlindMode}
            icon={<VisibilityOutlinedIcon />}
            testId="settings-colorblind-switch"
            onToggle={() => void toggleColorBlindMode()}
          />
          <SettingsSwitchItem
            title={t('settings.accessibility.reduceMotion')}
            description={t('settings.accessibility.reduceMotionDesc')}
            checked={reduceMotion}
            icon={<MotionPhotosOffOutlinedIcon />}
            testId="settings-reducemotion-switch"
            onToggle={() => void toggleReduceMotion()}
          />
        </List>
      </CardContent>
    </Card>
  );
}
