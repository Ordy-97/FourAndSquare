import { describe, expect, it } from 'vitest';
import { FESTIVE_COLORS, FESTIVE_COLORS_DARK, theme } from './index.js';

describe('festive palette', () => {
  it('defines exact specification light hex colors for festive tokens', () => {
    expect(FESTIVE_COLORS).toEqual({
      mango: { main: '#FFA41B', light: '#FFF4E0' },
      lagoon: { main: '#12B5CB', light: '#E0F7FA' },
      raspberry: { main: '#E8467C', light: '#FDE7EF' },
      lilac: { main: '#8B6CF0', light: '#F5F3FF' },
    });
  });

  it('attaches festive tokens to both light and dark color schemes in MUI theme', () => {
    expect(theme.colorSchemes.light?.palette.festive).toEqual(FESTIVE_COLORS);
    expect(theme.colorSchemes.dark?.palette.festive).toEqual(FESTIVE_COLORS_DARK);
  });
});
