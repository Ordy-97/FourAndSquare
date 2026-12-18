import { useState, type ReactNode } from 'react';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import List from '@mui/material/List';
import RestartAltOutlinedIcon from '@mui/icons-material/RestartAltOutlined';
import SmartToyOutlinedIcon from '@mui/icons-material/SmartToyOutlined';
import { useTranslation } from 'react-i18next';
import { resetTourStorage } from '../../../shared/tour/index.js';
import { resetTutorialData } from '../../../shared/tutorial/index.js';
import { useSettingsStore } from '../store/settingsStore.js';
import { SettingsSectionFrame } from './SettingsSectionFrame.js';
import { SettingsSwitchItem } from './SettingsSwitchItem.js';
import { SETTINGS_ACTION_BTN_SX } from './settingsLayoutSx.js';

async function executeWalkthroughReset(): Promise<void> {
  await resetTourStorage();
  await resetTutorialData();
  try {
    window.localStorage.removeItem('pwa_install_dismissed');
  } catch {
    // Ignore storage errors
  }
}

function CoachSwitchRow(): ReactNode {
  const { t } = useTranslation();
  const coachEnabled = useSettingsStore((s) => s.coachEnabled);
  const toggleCoachEnabled = useSettingsStore((s) => s.toggleCoachEnabled);
  return (
    <List disablePadding>
      <SettingsSwitchItem
        title={t('settings.walkthrough.coachMascot')}
        checked={coachEnabled}
        icon={<SmartToyOutlinedIcon />}
        testId="settings-coach-switch"
        onToggle={() => void toggleCoachEnabled()}
      />
    </List>
  );
}

function WalkthroughResetControls({
  isResetDone,
  onReset,
}: {
  readonly isResetDone: boolean;
  readonly onReset: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <>
      <Button
        variant="text"
        color="primary"
        size="small"
        startIcon={<RestartAltOutlinedIcon />}
        onClick={onReset}
        data-testid="settings-reset-tour-button"
        sx={SETTINGS_ACTION_BTN_SX}
      >
        {t('settings.walkthrough.resetBtn')}
      </Button>
      {isResetDone && (
        <Alert severity="success" sx={{ py: 0.5 }} data-testid="settings-reset-success-alert">
          {t('settings.walkthrough.resetSuccess')}
        </Alert>
      )}
    </>
  );
}

export function SettingsWalkthroughSection({
  plain = false,
}: {
  readonly plain?: boolean;
} = {}): ReactNode {
  const [isResetDone, setIsResetDone] = useState(false);

  const handleReset = async () => {
    await executeWalkthroughReset();
    setIsResetDone(true);
    setTimeout(() => setIsResetDone(false), 3000);
  };

  return (
    <SettingsSectionFrame plain={plain} stack>
      <CoachSwitchRow />
      <WalkthroughResetControls isResetDone={isResetDone} onReset={() => void handleReset()} />
    </SettingsSectionFrame>
  );
}
