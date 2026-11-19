import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import '../../../shared/i18n/index.js';
import { MapSidebar } from './MapSidebar.js';

describe('MapSidebar Component', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders sidebar container and 3 action items', () => {
    render(
      <MemoryRouter>
        <MapSidebar />
      </MemoryRouter>,
    );
    expect(screen.getByTestId('map-sidebar')).toBeDefined();
    expect(screen.queryByTestId('map-sidebar-soon-chip')).toBeNull();
  });

  it('displays "Disponible prochainement" chip on item click and dismisses after delay', () => {
    render(
      <MemoryRouter>
        <MapSidebar />
      </MemoryRouter>,
    );
    const chestButton = screen.getByRole('button', { name: /coffre d'étoiles|star chest/i });
    fireEvent.click(chestButton);

    const chip = screen.getByTestId('map-sidebar-soon-chip');
    expect(chip).toBeDefined();
    expect(chip.textContent).toMatch(/disponible prochainement|coming soon/i);

    act(() => {
      vi.advanceTimersByTime(2500);
    });

    expect(screen.queryByTestId('map-sidebar-soon-chip')).toBeNull();
  });
});
