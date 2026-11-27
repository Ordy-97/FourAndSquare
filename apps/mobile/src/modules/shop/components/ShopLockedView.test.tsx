import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '../../../app/theme/index.js';
import '../../../shared/i18n/index.js';
import { ShopLockedView } from './ShopLockedView.js';

const mockNavigate = vi.fn();

vi.mock('react-router', async () => {
  const actual = await vi.importActual<typeof import('react-router')>('react-router');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('ShopLockedView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders locked shop presentation with icon, title and description', () => {
    render(
      <MemoryRouter>
        <ThemeProvider theme={theme}>
          <ShopLockedView />
        </ThemeProvider>
      </MemoryRouter>,
    );

    expect(screen.getByTestId('shop-screen-locked')).toBeTruthy();
    expect(screen.getByText('Boutique verrouillée')).toBeTruthy();
    expect(
      screen.getByText(
        'Terminez le Chapitre 3 (niveau 22) pour débloquer Le Comptoir et ses bonus stratégiques.',
      ),
    ).toBeTruthy();
    expect(screen.getByTestId('shop-locked-back-btn')).toBeTruthy();
  });

  it('navigates to map when clicking back button', () => {
    render(
      <MemoryRouter>
        <ThemeProvider theme={theme}>
          <ShopLockedView />
        </ThemeProvider>
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByTestId('shop-locked-back-btn'));
    expect(mockNavigate).toHaveBeenCalledWith('/');
  });

  it('navigates to /dev/shop when clicking dev preview button in dev mode', () => {
    render(
      <MemoryRouter>
        <ThemeProvider theme={theme}>
          <ShopLockedView />
        </ThemeProvider>
      </MemoryRouter>,
    );

    const devBtn = screen.getByTestId('dev-open-shop-btn');
    expect(devBtn).toBeTruthy();
    fireEvent.click(devBtn);
    expect(mockNavigate).toHaveBeenCalledWith('/dev/shop');
  });
});
