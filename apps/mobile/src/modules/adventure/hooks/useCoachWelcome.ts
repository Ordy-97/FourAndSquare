import { useCallback, useEffect, useState } from 'react';
import { useEconomyStore } from '../../economy/index.js';
import { loadTutorialData, markIntroSeen } from '../storage/tutorialStorage.js';

export function useCoachWelcome(levelNumber: number) {
  const [lvl1PassedAtMount] = useState(() =>
    Boolean(useEconomyStore.getState().completedLevels['1']),
  );
  const shouldCheck = levelNumber === 1 && !lvl1PassedAtMount;
  const [isOpen, setIsOpen] = useState(false);
  const [loaded, setLoaded] = useState(() => !shouldCheck);

  useEffect(() => {
    if (!shouldCheck) return;
    let active = true;
    void loadTutorialData().then((tut) => {
      if (!active) return;
      setIsOpen(!tut.seenIntroKeys.includes('level1-welcome'));
      setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, [shouldCheck]);

  const complete = useCallback(() => {
    setIsOpen(false);
    void markIntroSeen('level1-welcome');
  }, []);

  return { isOpen, isPending: shouldCheck && (!loaded || isOpen), complete };
}
