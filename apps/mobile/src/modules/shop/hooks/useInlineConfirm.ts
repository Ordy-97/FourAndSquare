import { useCallback, useEffect, useRef, useState } from 'react';
import { getBoardAudio } from '../../board/index.js';
import { useSettingsStore } from '../../settings/index.js';

const CONFIRM_TIMEOUT_MS = 3500;

export function useInlineConfirm() {
  const [pendingKey, setPendingKey] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clear = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setPendingKey(null);
  }, []);

  const arm = useCallback(
    (key: string) => {
      clear();
      setPendingKey(key);
      if (useSettingsStore.getState().soundEnabled) {
        getBoardAudio().play('levelClick');
      }
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        setPendingKey(null);
      }, CONFIRM_TIMEOUT_MS);
    },
    [clear],
  );

  useEffect(() => clear, [clear]);

  return {
    pendingKey,
    arm,
    clear,
    isArmed: (key: string) => pendingKey === key,
  };
}
