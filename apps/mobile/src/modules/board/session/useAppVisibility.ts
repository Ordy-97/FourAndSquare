import { useEffect } from 'react';
import { App } from '@capacitor/app';

interface UseAppVisibilityOptions {
  readonly onPause: () => void;
  readonly onResume: () => void;
}

export function useAppVisibility({ onPause, onResume }: UseAppVisibilityOptions): void {
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) {
        onPause();
      } else {
        onResume();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);

    let removeAppListener: (() => void) | null = null;
    try {
      const listenerPromise = App.addListener('appStateChange', (state) => {
        if (!state.isActive) {
          onPause();
        } else {
          onResume();
        }
      });
      void listenerPromise.then((handle) => {
        removeAppListener = () => {
          void handle.remove();
        };
      });
    } catch {
      // Ignored if capacitor is not available
    }

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      removeAppListener?.();
    };
  }, [onPause, onResume]);
}
