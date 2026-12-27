import { useEffect, type ReactNode } from 'react';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import { useTranslation } from 'react-i18next';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { useSettingsStore } from '../store/settingsStore.js';
import { SettingsHeader } from './SettingsHeader.js';
import { SettingsAudioSection } from './SettingsAudioSection.js';
import { SettingsAppearanceSection } from './SettingsAppearanceSection.js';
import { SettingsLanguageSection } from './SettingsLanguageSection.js';
import { SettingsAccessibilitySection } from './SettingsAccessibilitySection.js';
import { SettingsWalkthroughSection } from './SettingsWalkthroughSection.js';
import { SettingsPwaSection } from './SettingsPwaSection.js';
import { SettingsAccountSection } from '../../account/index.js';
import { SettingsSaveTransferSection } from '../../save-transfer/index.js';
import { SettingsAdsPrivacySection } from '../../ads/index.js';
import { SettingsNotificationsSection } from './SettingsNotificationsSection.js';
import { DevShopPreviewSection } from './DevShopPreviewSection.js';
import { SettingsAboutSection } from './SettingsAboutSection.js';
import { SettingsGroupedCard, SettingsGroupHeader } from './SettingsSectionFrame.js';
import { SETTINGS_CONTAINER_SX } from './settingsLayoutSx.js';
import { useTrackScreen } from '../../../hooks/useAnalytics.js';

function SettingsSectionsContainer(): ReactNode {
  const { t } = useTranslation();
  const accountOn = isFeatureEnabled('account');

  return (
    <Container maxWidth="sm" sx={SETTINGS_CONTAINER_SX}>
      <SettingsGroupHeader label={t('settings.groups.account')} />
      {accountOn && <SettingsAccountSection />}
      <SettingsSaveTransferSection />

      <SettingsGroupHeader label={t('settings.groups.preferences')} />
      <SettingsGroupedCard
        sections={[
          <SettingsAudioSection key="audio" plain />,
          <SettingsAppearanceSection key="appearance" plain />,
          <SettingsLanguageSection key="language" plain />,
          <SettingsAccessibilitySection key="accessibility" plain />,
          <SettingsWalkthroughSection key="walkthrough" plain />,
        ]}
      />

      <SettingsNotificationsSection />
      <SettingsPwaSection />
      <SettingsAdsPrivacySection />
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
