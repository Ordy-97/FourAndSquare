import type { ReactNode } from 'react';
import { usePushGameSync } from '../hooks/usePushGameSync.js';
import { usePushPromptController } from '../hooks/usePushPromptController.js';
import { PushNotificationPromptModal } from './PushNotificationPromptModal.js';

export function PushNotificationPromptOverlay(): ReactNode {
  usePushGameSync();
  const ctrl = usePushPromptController();
  return (
    <PushNotificationPromptModal
      open={ctrl.open}
      preferredHour={ctrl.preferredHour}
      loading={ctrl.loading}
      errorReason={ctrl.errorReason}
      onAccept={() => void ctrl.handleAccept()}
      onDismiss={ctrl.handleDismiss}
    />
  );
}
