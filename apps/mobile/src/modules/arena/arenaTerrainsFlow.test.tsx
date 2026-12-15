import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import '../../shared/i18n/index.js';
import { resetFeatureFlagOverrides, setFeatureFlagOverride } from '../../shared/config/index.js';
import { ONLINE_TERRAIN_STORAGE_KEY } from '../../shared/ui/index.js';
import { ArenaCreateRoomForm } from './components/ArenaCreateRoomForm.js';

describe('Arena & Friendly terrain selection propagation', () => {
  beforeEach(() => {
    window.localStorage.removeItem(ONLINE_TERRAIN_STORAGE_KEY);
    setFeatureFlagOverride('onlineTerrains', true);
  });

  afterEach(() => {
    resetFeatureFlagOverrides();
    window.localStorage.removeItem(ONLINE_TERRAIN_STORAGE_KEY);
  });

  it('propagates Géant 9x9 2x2+ across both steps in Arena mode and hides 5x5/6x6', () => {
    const onCreate = vi.fn().mockResolvedValue(undefined);
    render(
      <ArenaCreateRoomForm
        mode="arena"
        coins={2000}
        xp={3000}
        busy={false}
        isOnline={true}
        errorCode={null}
        onCreate={onCreate}
      />,
    );

    expect(screen.queryByTestId('terrain-card-eclair')).toBeNull();
    expect(screen.queryByTestId('terrain-card-classique')).toBeNull();
    expect(screen.queryByTestId('terrain-card-custom')).toBeNull();

    fireEvent.click(screen.getByTestId('terrain-card-geant'));
    fireEvent.click(screen.getByTestId('arena-step-next-btn'));

    expect(screen.getByTestId('arena-rules-summary').textContent).toContain('Géant · 9×9 · 2×2+');
    fireEvent.click(screen.getByTestId('arena-tier-classic'));
    fireEvent.click(screen.getByTestId('arena-create-room-btn'));

    expect(onCreate).toHaveBeenCalledWith({
      stakeTier: 'classic',
      gridSize: 9,
      terrainId: 'geant',
      gridRows: 9,
      gridCols: 9,
      squareSizes: { min: 2 },
      turnSeconds: 15,
      targetScore: 0,
    });
  });

  it('propagates custom rectangular 9x6 2x2+ terrain in Friendly mode', () => {
    const onCreate = vi.fn().mockResolvedValue(undefined);
    render(
      <ArenaCreateRoomForm
        mode="friendly"
        coins={0}
        xp={0}
        busy={false}
        isOnline={true}
        errorCode={null}
        onCreate={onCreate}
      />,
    );

    expect(screen.queryByTestId('terrain-card-eclair')).toBeNull();
    expect(screen.queryByTestId('terrain-card-classique')).toBeNull();

    fireEvent.click(screen.getByTestId('terrain-card-custom'));
    fireEvent.click(screen.getByTestId('custom-rows-inc'));
    fireEvent.click(screen.getByTestId('custom-cols-dec'));
    fireEvent.click(screen.getByTestId('custom-cols-dec'));
    fireEvent.click(screen.getByTestId('custom-size-2'));
    fireEvent.click(screen.getByTestId('arena-create-room-btn'));

    expect(onCreate).toHaveBeenCalledWith({
      stakeTier: 'friendly',
      gridSize: 6,
      terrainId: 'custom',
      gridRows: 9,
      gridCols: 6,
      squareSizes: { min: 2 },
      turnSeconds: 15,
      targetScore: 0,
    });
  });
});
