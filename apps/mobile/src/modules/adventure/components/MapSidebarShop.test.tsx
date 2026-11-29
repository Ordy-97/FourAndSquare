import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import '../../../shared/i18n/index.js';
import { MapSidebar } from './MapSidebar.js';

const mockNavigate = vi.fn();
vi.mock('react-router', async () => {
  const actual = await vi.importActual('react-router');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('MapSidebar Shop Icon', () => {
  it('renders shop icon button on map when isShopUnlocked is true', () => {
    render(
      <MemoryRouter>
        <MapSidebar isShopUnlocked={true} />
      </MemoryRouter>,
    );

    const shopBtn = screen.getByTestId('map-shop-button');
    expect(shopBtn).toBeDefined();

    fireEvent.click(shopBtn);
    expect(mockNavigate).toHaveBeenCalledWith('/shop');
  });

  it('does not render shop button when isShopUnlocked is false', () => {
    render(
      <MemoryRouter>
        <MapSidebar isShopUnlocked={false} />
      </MemoryRouter>,
    );

    expect(screen.queryByTestId('map-shop-button')).toBeNull();
  });
});
