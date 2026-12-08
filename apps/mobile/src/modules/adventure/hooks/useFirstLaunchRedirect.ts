import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { getPendingInviteRoom } from '../../../shared/invite/index.js';
import { isNativePlatform } from '../../../shared/platform/index.js';
import { checkIsStandalone } from '../../../shared/pwa/index.js';
import { readRestoreCodeFromUrl, useSaveTransferStore } from '../../save-transfer/index.js';
import { loadTutorialData } from '../storage/tutorialStorage.js';

export function useFirstLaunchRedirect(
  isLoaded: boolean,
  completedLevels: Record<string, unknown>,
): boolean {
  const navigate = useNavigate();
  const [checked, setChecked] = useState(false);
  const isRestoringUrl = useSaveTransferStore((s) => s.isRestoringUrl);

  useEffect(() => {
    const inviteCode = getPendingInviteRoom();
    if (inviteCode) {
      void navigate(`/online?join=${inviteCode}&invite=1`, { replace: true });
      return;
    }
    if (!isLoaded || isRestoringUrl || readRestoreCodeFromUrl()) return;
    if (isNativePlatform() || checkIsStandalone()) {
      setChecked(true);
      return;
    }
    void loadTutorialData().then((tutorialData) => {
      const hasNoProgression = Object.keys(completedLevels).length === 0;
      if (!tutorialData.firstLaunchDone && hasNoProgression) {
        void navigate('/first-launch', { replace: true });
      } else {
        setChecked(true);
      }
    });
  }, [isLoaded, isRestoringUrl, completedLevels, navigate]);

  return checked;
}
