import { useCallback, useState } from 'react';

export function useSalonModals() {
  const [view, setView] = useState<'setup' | 'playing'>('setup');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  const [isGameOverDismissed, setIsGameOverDismissed] = useState(false);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);
  const requestRestart = useCallback(() => setIsResetConfirmOpen(true), []);
  const cancelRestart = useCallback(() => setIsResetConfirmOpen(false), []);

  const handleChangeRules = useCallback(() => {
    setIsGameOverDismissed(true);
    setIsDrawerOpen(true);
  }, []);

  return {
    view,
    setView,
    isDrawerOpen,
    setIsDrawerOpen,
    isResetConfirmOpen,
    setIsResetConfirmOpen,
    isGameOverDismissed,
    setIsGameOverDismissed,
    openDrawer,
    closeDrawer,
    requestRestart,
    cancelRestart,
    handleChangeRules,
  };
}
