import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '../theme/index.js';
import '../../shared/i18n/index.js';
import { BottomNavBar, getActiveTab } from './BottomNavBar.js';
import { useEconomyStore } from '../../modules/economy/index.js';

const mockNavigate = vi.fn();
let mockLocation = { pathname: '/' };

vi.mock('react-router', async () => {
  const actual = await vi.importActual<typeof import('react-router')>('react-router');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useLocation: () => mockLocation,
  };
});

describe('BottomNavBar', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockLocation = { pathname: '/' };
    useEconomyStore.setState({ xp: 0, isArenaUnlocked: false, isShopUnlocked: false });
  });

  it('renders navigation tabs (Map, Online, Free Play, Shop) with Shop last and masks Season', () => {
    render(
      <MemoryRouter>
        <ThemeProvider theme={theme}>
          <BottomNavBar />
        </ThemeProvider>
      </MemoryRouter>,
    );

    const buttons = screen.getAllByRole('button');
    expect(buttons.map((b) => b.getAttribute('data-testid'))).toEqual([
      'bottom-nav-map',
      'bottom-nav-arena',
      'bottom-nav-lounge',
      'bottom-nav-shop',
    ]);
    expect(screen.getByTestId('bottom-nav-arena').textContent).toContain('En ligne');
    expect(screen.getByTestId('bottom-nav-lounge').textContent).toContain('Partie libre');
    expect(screen.getByTestId('bottom-nav-shop').getAttribute('data-tour')).toBe('shop-unlock-tab');
    expect(screen.queryByTestId('bottom-nav-season')).toBeNull();
  });

  it('navigates when clicking tabs and tracks active tab across routes and legacy aliases', () => {
    render(
      <MemoryRouter>
        <ThemeProvider theme={theme}>
          <BottomNavBar />
        </ThemeProvider>
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByTestId('bottom-nav-shop'));
    expect(mockNavigate).toHaveBeenCalledWith('/shop');

    fireEvent.click(screen.getByTestId('bottom-nav-arena'));
    expect(mockNavigate).toHaveBeenCalledWith('/online');

    fireEvent.click(screen.getByTestId('bottom-nav-lounge'));
    expect(mockNavigate).toHaveBeenCalledWith('/lounge');

    fireEvent.click(screen.getByTestId('bottom-nav-map'));
    expect(mockNavigate).toHaveBeenCalledWith('/');

    expect(getActiveTab('/')).toBe('/');
    expect(getActiveTab('/online')).toBe('/online');
    expect(getActiveTab('/arena')).toBe('/online');
    expect(getActiveTab('/arena/play/ABCD')).toBe('/online');
    expect(getActiveTab('/lounge')).toBe('/lounge');
    expect(getActiveTab('/salon')).toBe('/lounge');
    expect(getActiveTab('/shop')).toBe('/shop');
  });

  it('hides on /adventure/play routes', () => {
    mockLocation = { pathname: '/adventure/play/level-1' };
    const { container } = render(
      <MemoryRouter>
        <ThemeProvider theme={theme}>
          <BottomNavBar />
        </ThemeProvider>
      </MemoryRouter>,
    );

    expect(container.firstChild).toBeNull();
  });

  it('elevates dynamically using --safe-area-bottom so system nav buttons do not overlap', () => {
    document.documentElement.style.setProperty('--safe-area-bottom', '48px');
    try {
      const { container } = render(
        <MemoryRouter>
          <ThemeProvider theme={theme}>
            <BottomNavBar />
          </ThemeProvider>
        </MemoryRouter>,
      );
      const rootPaper = container.firstChild as HTMLElement | null;
      expect(rootPaper).not.toBeNull();
      const style = window.getComputedStyle(rootPaper as HTMLElement);
      expect(style.paddingBottom).toContain('48px');
    } finally {
      document.documentElement.style.removeProperty('--safe-area-bottom');
    }
  });
});
