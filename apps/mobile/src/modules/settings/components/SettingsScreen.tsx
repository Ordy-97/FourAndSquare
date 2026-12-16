import { useEffect, type ReactNode } from 'react';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import { useSettingsStore } from '../store/settingsStore.js';
import { SettingsHeader } from './SettingsHeader.js';
import { SettingsAudioSection } from './SettingsAudioSection.js';
import { SettingsAppearanceSection } from './SettingsAppearanceSection.js';
import { SettingsLanguageSection } from './SettingsLanguageSection.js';
import { SettingsAccessibilitySection } from './SettingsAccessibilitySection.js';
import { SettingsWalkthroughSection } from './SettingsWalkthroughSection.js';
import { SettingsPwaSection } from './SettingsPwaSection.js';
import { SettingsInviteSection } from './SettingsInviteSection.js';
import { LeagueAccessCard } from '../../league/index.js';
import { SettingsAccountSection } from '../../account/index.js';
import { SettingsSaveTransferSection } from '../../save-transfer/index.js';
import { SettingsNotificationsSection } from './SettingsNotificationsSection.js';
import { DevShopPreviewSection } from './DevShopPreviewSection.js';
import { SettingsAboutSection } from './SettingsAboutSection.js';
import { SETTINGS_CONTAINER_SX } from './settingsLayoutSx.js';
import { useTrackScreen } from '../../../hooks/useAnalytics.js';

function SettingsSectionsContainer(): ReactNode {
  return (
    <Container maxWidth="sm" sx={SETTINGS_CONTAINER_SX}>
      <SettingsAudioSection />
      <SettingsAppearanceSection />
      <SettingsLanguageSection />
      <SettingsAccessibilitySection />
      <SettingsWalkthroughSection />
      <SettingsPwaSection />
      <SettingsInviteSection />
      <LeagueAccessCard />
      <SettingsAccountSection />
      <SettingsSaveTransferSection />
      <SettingsNotificationsSection />
      <DevShopPreviewSection />
      <SettingsAboutSection />
    </Container>
  );
}

export function SettingsScreen(): ReactNode {
  useTrackScreen('settings');
  const isLoaded = useSettingsStore((s) => s.isLoaded);

  useEffect(() => {
    if (!isLoaded) void useSettingsStore.getState().load();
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
      <SettingsSectionsContainer />
    </Box>
  );
}
