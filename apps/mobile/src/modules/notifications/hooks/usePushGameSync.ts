import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useEconomy } from '../../economy/index.js';
import { loadPushPromptState, syncPushGameState } from '../services/index.js';
import { useGamePushSnapshot } from './useGamePushSnapshot.js';

const SYNC_THROTTLE_MS = 30_000;

export function usePushGameSync(): void {
  const { isLoaded } = useEconomy();
  const { i18n } = useTranslation();
  const snapshot = useGamePushSnapshot();
  const lastSyncKeyRef = useRef('');
  const lastSyncMsRef = useRef(0);

  useEffect(() => {
    if (!isLoaded) return;
    const key = [
      snapshot.currentLevel,
      snapshot.winStreak,
      snapshot.lives,
      snapshot.isArenaUnlocked,
      i18n.language,
    ].join(':');
    const now = Date.now();
    if (key === lastSyncKeyRef.current && now - lastSyncMsRef.current < SYNC_THROTTLE_MS) return;
    lastSyncKeyRef.current = key;
    lastSyncMsRef.current = now;
    void syncPushGameState(snapshot, loadPushPromptState().preferredHour).catch(() => undefined);
  }, [i18n.language, isLoaded, snapshot]);
}
