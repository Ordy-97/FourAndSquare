import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { i18n } from '../../shared/i18n/index.js';
import { analyticsService } from '../../services/analyticsService.js';
import { INVITE_BASE_URL, buildInviteUrl } from '../../shared/invite/index.js';
import { InviteFriendButton } from './InviteFriendButton.js';

function renderInviteButton(props: Parameters<typeof InviteFriendButton>[0]) {
  return render(
    <I18nextProvider i18n={i18n}>
      <InviteFriendButton {...props} />
    </I18nextProvider>,
  );
}

describe('InviteFriendButton & inviteShare', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    void i18n.changeLanguage('fr');
  });

  it('builds invite URLs with ?src=invite and friendly params before #', () => {
    expect(buildInviteUrl()).toBe('https://four-and-square.vercel.app/?src=invite');
    expect(buildInviteUrl('ABCD')).toBe(
      'https://four-and-square.vercel.app/?src=invite#/arena?join=ABCD',
    );
    expect(buildInviteUrl('abcd', 'friendly_lobby')).toBe(
      'https://four-and-square.vercel.app/?src=invite_friendly&room=ABCD',
    );
  });

  it('uses navigator.share when available and emits friend_invite_sent native_share', async () => {
    const trackSpy = vi.spyOn(analyticsService, 'track').mockImplementation(() => {});
    const share = vi.fn().mockResolvedValue(undefined);
    const openWindow = vi.fn();

    renderInviteButton({
      context: 'arena_lobby',
      roomCode: 'WXYZ',
      testId: 'arena-invite-btn',
      shareEnv: { share, openWindow },
    });

    fireEvent.click(screen.getByTestId('arena-invite-btn'));

    await waitFor(() => {
      expect(share).toHaveBeenCalledWith({
        title: 'FourAndSquare',
        text: 'Rejoins mon duel FourAndSquare ! Code salon : WXYZ.',
        url: `${INVITE_BASE_URL}#/arena?join=WXYZ`,
      });
    });
    expect(openWindow).not.toHaveBeenCalled();
    expect(trackSpy).toHaveBeenCalledWith({
      eventName: 'friend_invite_sent',
      properties: { channel: 'native_share', context: 'arena_lobby' },
    });
  });

  it('does not emit event and does not fallback when user aborts native share', async () => {
    const trackSpy = vi.spyOn(analyticsService, 'track').mockImplementation(() => {});
    const abortErr = new Error('Cancelled');
    abortErr.name = 'AbortError';
    const share = vi.fn().mockRejectedValue(abortErr);
    const openWindow = vi.fn();
    const writeClipboard = vi.fn();

    renderInviteButton({
      context: 'settings',
      testId: 'settings-invite-btn',
      shareEnv: { share, openWindow, writeClipboard },
    });

    fireEvent.click(screen.getByTestId('settings-invite-btn'));

    await waitFor(() => expect(share).toHaveBeenCalled());
    expect(openWindow).not.toHaveBeenCalled();
    expect(writeClipboard).not.toHaveBeenCalled();
    expect(trackSpy).not.toHaveBeenCalled();
  });

  it('falls back to WhatsApp when navigator.share is unavailable and emits whatsapp', async () => {
    const trackSpy = vi.spyOn(analyticsService, 'track').mockImplementation(() => {});
    const openWindow = vi.fn().mockReturnValue({});

    renderInviteButton({
      context: 'settings',
      testId: 'settings-invite-btn',
      shareEnv: { openWindow },
    });

    fireEvent.click(screen.getByTestId('settings-invite-btn'));

    await waitFor(() => {
      expect(openWindow).toHaveBeenCalledWith(expect.stringContaining('https://wa.me/?text='));
    });
    const waUrl = openWindow.mock.calls[0]?.[0] as string;
    expect(decodeURIComponent(waUrl)).toContain(INVITE_BASE_URL);
    expect(trackSpy).toHaveBeenCalledWith({
      eventName: 'friend_invite_sent',
      properties: { channel: 'whatsapp', context: 'settings' },
    });
  });

  it('falls back to clipboard with confirmation snackbar when WhatsApp fails and emits copy', async () => {
    const trackSpy = vi.spyOn(analyticsService, 'track').mockImplementation(() => {});
    const openWindow = vi.fn().mockReturnValue(null);
    const writeClipboard = vi.fn().mockResolvedValue(undefined);

    renderInviteButton({
      context: 'arena_lobby',
      roomCode: 'Q7M2',
      testId: 'arena-invite-btn',
      shareEnv: { openWindow, writeClipboard },
    });

    fireEvent.click(screen.getByTestId('arena-invite-btn'));

    await waitFor(() => {
      expect(writeClipboard).toHaveBeenCalledWith(
        `Rejoins mon duel FourAndSquare ! Code salon : Q7M2. ${INVITE_BASE_URL}#/arena?join=Q7M2`,
      );
    });
    expect(await screen.findByTestId('invite-copied-snackbar')).toBeTruthy();
    expect(trackSpy).toHaveBeenCalledWith({
      eventName: 'friend_invite_sent',
      properties: { channel: 'copy', context: 'arena_lobby' },
    });
  });

  it('shares friendly invite URL before # and emits friend_invite_sent with friendly_lobby context', async () => {
    const trackSpy = vi.spyOn(analyticsService, 'track').mockImplementation(() => {});
    const share = vi.fn().mockResolvedValue(undefined);

    renderInviteButton({
      context: 'friendly_lobby',
      roomCode: 'M4K9',
      testId: 'friendly-invite-btn',
      shareEnv: { share },
    });

    fireEvent.click(screen.getByTestId('friendly-invite-btn'));

    await waitFor(() => {
      expect(share).toHaveBeenCalledWith({
        title: 'FourAndSquare',
        text: 'Viens faire une partie amicale sur FourAndSquare ! Rejoins ma salle (M4K9) :',
        url: 'https://four-and-square.vercel.app/?src=invite_friendly&room=M4K9',
      });
    });
    expect(trackSpy).toHaveBeenCalledWith({
      eventName: 'friend_invite_sent',
      properties: { channel: 'native_share', context: 'friendly_lobby' },
    });
  });
});
