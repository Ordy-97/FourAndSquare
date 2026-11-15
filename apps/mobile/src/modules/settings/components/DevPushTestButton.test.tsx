import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { DevPushTestButton } from './DevPushTestButton.js';
import * as testPushService from '../services/testPushNotification.js';

describe('DevPushTestButton', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders button and triggers sendTestNotification on click', async () => {
    vi.spyOn(testPushService, 'sendTestNotification').mockResolvedValueOnce({
      success: true,
      method: 'local',
      message: 'Notification de test affichée !',
    });

    render(<DevPushTestButton />);

    const btn = screen.getByTestId('dev-test-push-btn');
    expect(btn).toBeDefined();

    fireEvent.click(btn);

    await waitFor(() => {
      expect(screen.getByText('Notification de test affichée !')).toBeDefined();
    });
  });

  it('displays error message when sendTestNotification fails', async () => {
    vi.spyOn(testPushService, 'sendTestNotification').mockRejectedValueOnce(new Error('Boom'));

    render(<DevPushTestButton />);
    const btn = screen.getByTestId('dev-test-push-btn');
    fireEvent.click(btn);

    await waitFor(() => {
      expect(screen.getByText('Erreur lors du test de notification.')).toBeDefined();
    });
  });
});
