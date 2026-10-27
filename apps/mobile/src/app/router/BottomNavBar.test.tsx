import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '../theme/index.js';
import '../../shared/i18n/index.js';
import { BottomNavBar } from './BottomNavBar.js';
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
    useEconomyStore.setState({ xp: 0, isArenaUnlocked: false });
  });

  it('renders all 5 navigation tabs', () => {
    render(
      <MemoryRouter>
        <ThemeProvider theme={theme}>
          <BottomNavBar />
        </ThemeProvider>
      </MemoryRouter>,
    );

    expect(screen.getByTestId('bottom-nav-map')).toBeTruthy();
    expect(screen.getByTestId('bottom-nav-arena')).toBeTruthy();
    expect(screen.getByTestId('bottom-nav-lounge')).toBeTruthy();
    expect(screen.getByTestId('bottom-nav-season')).toBeTruthy();
    expect(screen.getByTestId('bottom-nav-shop')).toBeTruthy();
  });

  it('navigates when clicking tabs', () => {
    render(
      <MemoryRouter>
        <ThemeProvider theme={theme}>
          <BottomNavBar />
        </ThemeProvider>
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByTestId('bottom-nav-arena'));
    expect(mockNavigate).toHaveBeenCalledWith('/arena');

    fireEvent.click(screen.getByTestId('bottom-nav-lounge'));
    expect(mockNavigate).toHaveBeenCalledWith('/lounge');

    fireEvent.click(screen.getByTestId('bottom-nav-season'));
    expect(mockNavigate).toHaveBeenCalledWith('/season');

    fireEvent.click(screen.getByTestId('bottom-nav-shop'));
    expect(mockNavigate).toHaveBeenCalledWith('/shop');

    fireEvent.click(screen.getByTestId('bottom-nav-map'));
    expect(mockNavigate).toHaveBeenCalledWith('/');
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
});
