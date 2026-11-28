import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import '../../shared/i18n/index.js';
import { PushNotificationPromptModal } from './index.js';

describe('PushNotificationPromptModal', () => {
  it('renders 17h reminder perks and invokes onAccept / onDismiss callbacks', () => {
    const onAccept = vi.fn();
    const onDismiss = vi.fn();
    render(
      <PushNotificationPromptModal
        open={true}
        preferredHour={17}
        loading={false}
        errorReason={null}
        onAccept={onAccept}
        onDismiss={onDismiss}
      />,
    );

    const modal = screen.getByTestId('push-notification-prompt-modal');
    expect(modal.textContent).toContain('17h00');

    fireEvent.click(screen.getByTestId('push-prompt-accept-btn'));
    expect(onAccept).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByTestId('push-prompt-dismiss-btn'));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('displays contextual error alert when subscription fails', () => {
    render(
      <PushNotificationPromptModal
        open={true}
        preferredHour={17}
        loading={false}
        errorReason="missing_vapid"
        onAccept={vi.fn()}
        onDismiss={vi.fn()}
      />,
    );

    expect(screen.getByTestId('push-notification-prompt-modal').textContent).toContain(
      'VITE_VAPID_PUBLIC_KEY',
    );
  });
});
