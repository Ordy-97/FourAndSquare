import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import '../../../../shared/i18n/index.js';
import { DefeatModal } from './DefeatModal.js';

describe('DefeatModal Shop Link', () => {
  it('renders discreet link "Il te manque un bonus ?" when isShopUnlocked is true', () => {
    const handleOpenShop = vi.fn();
    render(
      <DefeatModal
        open={true}
        onClose={vi.fn()}
        onRetry={vi.fn()}
        isShopUnlocked={true}
        onOpenShop={handleOpenShop}
      />,
    );

    const link = screen.getByTestId('defeat-modal-shop-link');
    expect(link).toBeDefined();
    expect(link.textContent).toContain('Il te manque un bonus ?');

    fireEvent.click(link);
    expect(handleOpenShop).toHaveBeenCalledTimes(1);
  });

  it('does not render shop link when isShopUnlocked is false', () => {
    render(
      <DefeatModal
        open={true}
        onClose={vi.fn()}
        onRetry={vi.fn()}
        isShopUnlocked={false}
        onOpenShop={vi.fn()}
      />,
    );

    expect(screen.queryByTestId('defeat-modal-shop-link')).toBeNull();
  });
});
