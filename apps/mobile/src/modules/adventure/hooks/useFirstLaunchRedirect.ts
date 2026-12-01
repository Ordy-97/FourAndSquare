import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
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
    if (!isLoaded || isRestoringUrl || readRestoreCodeFromUrl()) return;
    if (checkIsStandalone()) {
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
