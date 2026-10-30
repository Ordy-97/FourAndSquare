import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { loadTutorialData } from '../storage/tutorialStorage.js';

export function useFirstLaunchRedirect(
  isLoaded: boolean,
  completedLevels: Record<string, unknown>,
): boolean {
  const navigate = useNavigate();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (!isLoaded) return;
    void loadTutorialData().then((tutorialData) => {
      const hasNoProgression = Object.keys(completedLevels).length === 0;
      if (!tutorialData.firstLaunchDone && hasNoProgression) {
        void navigate('/first-launch', { replace: true });
      } else {
        setChecked(true);
      }
    });
  }, [isLoaded, completedLevels, navigate]);

  return checked;
}
