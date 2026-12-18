import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { usePwaInstall } from '../../../../hooks/usePwaInstall.js';
import { releaseOverlaySlot, requestOverlaySlot } from '../../../../shared/lib/overlaySlot.js';
import { hasPromptShownInSession } from '../../../../shared/lib/sessionPromptArbiter.js';
import { PwaInstallModal } from './PwaInstallModal.js';

const POST_VICTORY_PWA_DELAY_MS = 1200;

export interface PostVictoryPwaInstallOverlayProps {
  readonly completedLevelsCount: number;
  readonly suppressed: boolean;
  readonly isMapScreen: boolean;
  readonly onOpenGuide: () => void;
  readonly onInstallAccepted?: () => void | Promise<void>;
}

function useSchedulePostVictoryPwa(eligible: boolean, setOpen: (next: boolean) => void): void {
  useEffect(() => {
    if (!eligible) return;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let opened = false;
    const cancelSlot = requestOverlaySlot('pwaInstall', (release) => {
      timer = setTimeout(() => {
        if (hasPromptShownInSession('pwaInstall')) {
          release();
          return;
        }
        opened = true;
        setOpen(true);
      }, POST_VICTORY_PWA_DELAY_MS);
    });
    return () => {
      if (timer) clearTimeout(timer);
      if (!opened) cancelSlot();
    };
  }, [eligible, setOpen]);
}

export function PostVictoryPwaInstallOverlay(props: PostVictoryPwaInstallOverlayProps): ReactNode {
  const { completedLevelsCount, suppressed, isMapScreen, onOpenGuide, onInstallAccepted } = props;
  const pwa = usePwaInstall({ onInstallAccepted });
  const [open, setOpen] = useState(false);
  const wasOpenRef = useRef(false);

  const eligible =
    isMapScreen &&
    !suppressed &&
    completedLevelsCount >= 1 &&
    pwa.isInstallable &&
    !hasPromptShownInSession('pwaInstall');

  useSchedulePostVictoryPwa(eligible, setOpen);

  useEffect(() => {
    if (wasOpenRef.current && !open && !suppressed) releaseOverlaySlot('pwaInstall');
    wasOpenRef.current = open;
  }, [open, suppressed]);

  const handleInstall = useCallback(() => {
    setOpen(false);
    if (pwa.canPromptNative) {
      void pwa.triggerInstall();
    } else {
      pwa.dismissInstall();
      onOpenGuide();
    }
  }, [pwa, onOpenGuide]);

  const handleDismiss = useCallback(() => {
    setOpen(false);
    pwa.dismissInstall();
  }, [pwa]);

  return <PwaInstallModal open={open} onInstall={handleInstall} onDismiss={handleDismiss} />;
}
