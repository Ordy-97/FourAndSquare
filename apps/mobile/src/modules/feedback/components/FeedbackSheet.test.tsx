import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '../../../app/theme/index.js';
import '../../../shared/i18n/index.js';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import {
  createInMemoryFeedbackTransport,
  resetFeedbackTransportPort,
  setFeedbackTransportPort,
} from '../services/index.js';
import { resetFeedbackStorageForTests } from '../storage/index.js';
import { FeedbackSheet } from './FeedbackSheet.js';

describe('FeedbackSheet Component', () => {
  let transport: ReturnType<typeof createInMemoryFeedbackTransport>;

  beforeEach(() => {
    resetFeedbackStorageForTests(createMemoryStorage());
    transport = createInMemoryFeedbackTransport();
    setFeedbackTransportPort(transport);
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    resetFeedbackTransportPort();
  });

  it('disables submit until category or text is entered, tracks 500-char counter, and has no PII fields', async () => {
    const onClose = vi.fn();
    render(
      <ThemeProvider theme={theme}>
        <FeedbackSheet
          open
          trigger="manual"
          kind="manual"
          showSentimentRow
          contextInput={{ screen: 'settings' }}
          onClose={onClose}
        />
      </ThemeProvider>,
    );

    const submitBtn = screen.getByTestId('feedback-submit-btn') as HTMLButtonElement;
    expect(submitBtn.disabled).toBe(true);
    expect(screen.queryByRole('textbox', { name: /email|nom|name/i })).toBeNull();
    expect(screen.getByTestId('feedback-char-counter').textContent).toBe('0/500');

    const input = screen.getByTestId('feedback-message-input') as HTMLTextAreaElement;
    fireEvent.change(input, { target: { value: 'Super jeu' } });
    expect(screen.getByTestId('feedback-char-counter').textContent).toBe('9/500');
    expect(submitBtn.disabled).toBe(false);

    fireEvent.click(screen.getByTestId('feedback-category-idea'));
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByTestId('feedback-confirmation')).toBeTruthy();
    });
    expect(transport.getEntries()).toHaveLength(1);
    expect(transport.getEntries()[0]?.categories).toEqual(['idea']);
    expect(transport.getEntries()[0]?.message).toBe('Super jeu');
  });
});
