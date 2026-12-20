// @vitest-environment happy-dom
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import '../../i18n/index.js';
import { TerrainCarousel } from './TerrainCarousel.js';
import { DEFAULT_TERRAIN_SELECTION } from './terrainSelectionStorage.js';

describe('TerrainCarousel component', () => {
  it('renders only Grand 8x8 and Géant 9x9 in Arena mode (no 5x5, 6x6, or custom)', () => {
    const onChange = vi.fn();
    render(
      <TerrainCarousel
        value={DEFAULT_TERRAIN_SELECTION}
        onChange={onChange}
        allowCustom={false}
        persistSelection={false}
      />,
    );

    expect(screen.getByTestId('terrain-card-grand')).toBeTruthy();
    expect(screen.getByTestId('terrain-card-geant')).toBeTruthy();
    expect(screen.queryByTestId('terrain-card-eclair')).toBeNull();
    expect(screen.queryByTestId('terrain-card-classique')).toBeNull();
    expect(screen.queryByTestId('terrain-card-custom')).toBeNull();

    fireEvent.click(screen.getByTestId('terrain-card-geant'));
    expect(onChange).toHaveBeenCalledWith({
      terrainId: 'geant',
      gridRows: 9,
      gridCols: 9,
      squareSizes: { max: 2 },
    });
  });

  it('renders custom card and controls when allowCustom is enabled', () => {
    const onChange = vi.fn();
    render(
      <TerrainCarousel
        value={{ terrainId: 'custom', gridRows: 8, gridCols: 6, squareSizes: { max: 2 } }}
        onChange={onChange}
        allowCustom={true}
        persistSelection={false}
      />,
    );

    expect(screen.getByTestId('terrain-card-custom')).toBeTruthy();
    expect(screen.getByTestId('custom-terrain-controls')).toBeTruthy();
    expect(screen.getByTestId('custom-size-1').textContent).toBe('1×1');
    expect(screen.getByTestId('custom-size-2').textContent).toBe('2×2');
    expect(screen.getByTestId('custom-size-3').textContent).toBe('3×3');
    expect(screen.getByTestId('custom-size-all').textContent).toBe('Tous');

    fireEvent.click(screen.getByTestId('custom-rows-inc'));
    expect(onChange).toHaveBeenCalledWith({
      terrainId: 'custom',
      gridRows: 9,
      gridCols: 6,
      squareSizes: { max: 2 },
    });

    fireEvent.click(screen.getByTestId('custom-size-1'));
    expect(onChange).toHaveBeenCalledWith({
      terrainId: 'custom',
      gridRows: 8,
      gridCols: 6,
      squareSizes: { max: 1 },
    });

    fireEvent.click(screen.getByTestId('custom-size-all'));
    expect(onChange).toHaveBeenCalledWith({
      terrainId: 'custom',
      gridRows: 8,
      gridCols: 6,
    });
  });
});
