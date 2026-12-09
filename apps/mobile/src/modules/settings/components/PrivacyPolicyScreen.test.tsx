import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { I18nextProvider } from 'react-i18next';
import { i18n } from '../../../shared/i18n/index.js';
import { SUPPORT_EMAIL } from '../../../shared/config/index.js';
import { PrivacyPolicyScreen } from './PrivacyPolicyScreen.js';

describe('PrivacyPolicyScreen', () => {
  it('renders privacy sections without requiring authentication', () => {
    render(
      <I18nextProvider i18n={i18n}>
        <MemoryRouter>
          <PrivacyPolicyScreen />
        </MemoryRouter>
      </I18nextProvider>,
    );

    expect(screen.getByTestId('privacy-policy-screen')).toBeDefined();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain('confidentialit');
    expect(screen.getAllByText(/device_id/i).length).toBeGreaterThan(0);
    expect(screen.getByText(new RegExp(SUPPORT_EMAIL, 'i'))).toBeDefined();
  });
});
