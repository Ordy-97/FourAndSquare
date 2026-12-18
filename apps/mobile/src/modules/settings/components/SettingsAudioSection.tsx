import type { ReactNode } from 'react';
import Typography from '@mui/material/Typography';
import List from '@mui/material/List';
import VolumeUpOutlinedIcon from '@mui/icons-material/VolumeUpOutlined';
import VolumeOffOutlinedIcon from '@mui/icons-material/VolumeOffOutlined';
import VibrationOutlinedIcon from '@mui/icons-material/VibrationOutlined';
import { useTranslation } from 'react-i18next';
import { getBoardAudio } from '../../board/index.js';
import { capacitorHapticsPort } from '../../../shared/lib/ports/index.js';
import { useSettingsStore } from '../store/settingsStore.js';
import { SettingsSectionFrame } from './SettingsSectionFrame.js';
import { SettingsSwitchItem } from './SettingsSwitchItem.js';
import { SETTINGS_TITLE_SX } from './settingsLayoutSx.js';

function useAudioToggles(soundEnabled: boolean, hapticsEnabled: boolean) {
  const toggleSound = useSettingsStore((s) => s.toggleSound);
  const toggleHaptics = useSettingsStore((s) => s.toggleHaptics);

  const onToggleSound = () => {
    const next = !soundEnabled;
    void toggleSound();
    if (next) setTimeout(() => getBoardAudio().play('place'), 50);
  };

  const onToggleHaptics = () => {
    const next = !hapticsEnabled;
    void toggleHaptics();
    if (next) setTimeout(() => void capacitorHapticsPort.impact('medium'), 50);
  };

  return { onToggleSound, onToggleHaptics };
}

export function SettingsAudioSection({
  plain = false,
}: {
  readonly plain?: boolean;
} = {}): ReactNode {
  const { t } = useTranslation();
  const soundEnabled = useSettingsStore((s) => s.soundEnabled);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);
  const { onToggleSound, onToggleHaptics } = useAudioToggles(soundEnabled, hapticsEnabled);

  return (
    <SettingsSectionFrame plain={plain}>
      <Typography variant="subtitle1" sx={{ ...SETTINGS_TITLE_SX, mb: 0.25 }}>
        {t('settings.audio.title')}
      </Typography>
      <List disablePadding>
        <SettingsSwitchItem
          title={t('settings.audio.sound')}
          checked={soundEnabled}
          icon={soundEnabled ? <VolumeUpOutlinedIcon /> : <VolumeOffOutlinedIcon />}
          testId="settings-sound-switch"
          onToggle={onToggleSound}
        />
        <SettingsSwitchItem
          title={t('settings.audio.haptics')}
          checked={hapticsEnabled}
          icon={<VibrationOutlinedIcon />}
          testId="settings-haptics-switch"
          onToggle={onToggleHaptics}
        />
      </List>
    </SettingsSectionFrame>
  );
}
