import { describe, expect, it } from 'vitest';
import { theme } from '../../app/theme/index.js';
import { buildBoardPalette } from './hooks/index.js';

describe('Board Palette', () => {
  it('extracts primary and secondary colors directly from MUI theme without hardcoding', () => {
    const palette = buildBoardPalette(theme);

    expect(palette.player1).toBe(theme.palette.primary.main);
    expect(palette.player1).toBe('#2E3192');

    expect(palette.player2).toBe(theme.palette.secondary.main);
    expect(palette.player2).toBe('#F2594B');

    expect(palette.gridLine).toBe(theme.palette.divider);
    expect(palette.squareBorder1).toBe(theme.palette.primary.main);
    expect(palette.squareBorder2).toBe(theme.palette.secondary.main);
  });

  it('derives alpha fills and visual aids from the theme colors', () => {
    const palette = buildBoardPalette(theme);

    // Primary = 46, 49, 146 (#2E3192)
    expect(palette.squareFill1).toContain('46, 49, 146');
    expect(palette.visualAids1).toContain('46, 49, 146');

    // Secondary = 242, 89, 75 (#F2594B)
    expect(palette.squareFill2).toContain('242, 89, 75');
    expect(palette.visualAids2).toContain('242, 89, 75');
    expect(palette.cellFill1).toBe(palette.squareFill1);
    expect(palette.cellFill2).toBe(palette.squareFill2);
    expect(palette.dotEmpty).toBe(theme.palette.text.secondary);
    expect(palette.dotEmptyBorder).toBe(theme.palette.background.default);
    expect(palette.player2InnerDot).toBe(theme.palette.background.default);
  });

  it('contains zero default MUI blue (#1976d2)', () => {
    const palette = buildBoardPalette(theme);
    const serialized = JSON.stringify(palette);
    expect(serialized).not.toContain('#1976d2');
  });

  it('builds dark mode board palette from theme.colorSchemes.dark', () => {
    const dark = theme.colorSchemes?.dark?.palette;
    const palette = buildBoardPalette(theme, 'dark');

    expect(palette.player1).toBe(dark?.primary.main);
    expect(palette.player1).toBe('#6E78FF');
    expect(palette.player2).toBe(dark?.secondary.main);
    expect(palette.player2).toBe('#FF7265');
    expect(palette.gridLine).toBe(dark?.divider);
    expect(palette.dotEmptyBorder).toBe(dark?.background.default);
    expect(palette.player2InnerDot).toBe('#0E111B');
    expect(palette.comboShadow).toContain('14, 17, 27');
    expect(JSON.stringify(palette)).not.toContain('#1976d2');
  });
});
