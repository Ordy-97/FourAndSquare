// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router';
import { I18nextProvider } from 'react-i18next';
import { i18n } from '../../shared/i18n/index.js';
import { AppLayout } from './AppLayout.js';

function NavHarness() {
  const navigate = useNavigate();
  return (
    <div>
      <button type="button" data-testid="go-settings" onClick={() => void navigate('/settings')}>
        Settings
      </button>
      <button type="button" data-testid="go-map" onClick={() => void navigate('/')}>
        Map
      </button>
    </div>
  );
}

describe('AppLayout scroll restoration', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('scrolls to top on route navigation except when entering Adventure Map (/)', () => {
    const scrollSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    render(
      <I18nextProvider i18n={i18n}>
        <MemoryRouter initialEntries={['/']}>
          <Routes>
            <Route element={<AppLayout />}>
              <Route path="/" element={<NavHarness />} />
              <Route path="/settings" element={<NavHarness />} />
            </Route>
          </Routes>
        </MemoryRouter>
      </I18nextProvider>,
    );

    expect(scrollSpy).not.toHaveBeenCalled();

    fireEvent.click(screen.getByTestId('go-settings'));
    expect(scrollSpy).toHaveBeenCalledTimes(1);
    expect(scrollSpy).toHaveBeenLastCalledWith({ top: 0, left: 0, behavior: 'auto' });

    scrollSpy.mockClear();
    fireEvent.click(screen.getByTestId('go-map'));
    expect(scrollSpy).not.toHaveBeenCalled();
  });
});
