import { useEffect, type ReactNode } from 'react';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import { useSettingsStore } from '../store/settingsStore.js';
import { SettingsHeader } from './SettingsHeader.js';
import { SettingsAudioSection } from './SettingsAudioSection.js';
import { SettingsLanguageSection } from './SettingsLanguageSection.js';
import { SettingsAccessibilitySection } from './SettingsAccessibilitySection.js';
import { SettingsWalkthroughSection } from './SettingsWalkthroughSection.js';
import { SettingsPwaSection } from './SettingsPwaSection.js';
import { SettingsNotificationsSection } from './SettingsNotificationsSection.js';
import { SettingsAboutSection } from './SettingsAboutSection.js';
import { useTrackScreen } from '../../../hooks/useAnalytics.js';

export function SettingsScreen(): ReactNode {
  useTrackScreen('settings');
  const isLoaded = useSettingsStore((s) => s.isLoaded);

  useEffect(() => {
    if (!isLoaded) {
      void useSettingsStore.getState().load();
    }
  }, [isLoaded]);

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100dvh',
        bgcolor: 'background.default',
      }}
    >
      <SettingsHeader />
      <Container
        maxWidth="sm"
        sx={{
          py: 2,
          pb: 6,
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
        }}
      >
        <SettingsAudioSection />
        <SettingsLanguageSection />
        <SettingsAccessibilitySection />
        <SettingsWalkthroughSection />
        <SettingsPwaSection />
        <SettingsNotificationsSection />
        <SettingsAboutSection />
      </Container>
    </Box>
  );
}
