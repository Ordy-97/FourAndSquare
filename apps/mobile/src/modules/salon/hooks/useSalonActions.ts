import { useCallback } from 'react';
import type { useGameSession } from '../../board/index.js';
import type { SalonConfig } from '../model/index.js';
import type { useSalonModals } from './useSalonModals.js';
import { analyticsService } from '../../../services/analyticsService.js';

export function useSalonActions(
  session: ReturnType<typeof useGameSession>,
  modals: ReturnType<typeof useSalonModals>,
  updateConfig: (cfg: SalonConfig) => Promise<void>,
  setGameKey: React.Dispatch<React.SetStateAction<number>>,
) {
  const handleRestart = useCallback(() => {
    session.restart();
    modals.setIsGameOverDismissed(false);
    modals.setIsResetConfirmOpen(false);
    setGameKey((k) => k + 1);
  }, [session, modals, setGameKey]);

  const handleStartGame = useCallback(
    async (next: SalonConfig) => {
      analyticsService.track({
        eventName: 'lounge_match_started',
        properties: { opponentType: next.matchType, gridSize: next.gridSize },
      });
      await updateConfig(next);
      session.restart();
      modals.setIsGameOverDismissed(false);
      modals.setView('playing');
      setGameKey((k) => k + 1);
    },
    [updateConfig, session, modals, setGameKey],
  );

  const handleApplyConfig = useCallback(
    async (next: SalonConfig) => {
      await updateConfig(next);
      modals.setIsDrawerOpen(false);
      session.restart();
      modals.setIsGameOverDismissed(false);
      setGameKey((k) => k + 1);
    },
    [updateConfig, session, modals, setGameKey],
  );

  return { handleRestart, handleStartGame, handleApplyConfig };
}
