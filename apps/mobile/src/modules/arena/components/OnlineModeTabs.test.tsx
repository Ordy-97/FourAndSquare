import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '../../../app/theme/index.js';
import '../../../shared/i18n/index.js';
import { OnlineModeTabs } from './OnlineModeTabs.js';

describe('OnlineModeTabs', () => {
  it('highlights only the selected tab via distinct active class and aria-selected', () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <ThemeProvider theme={theme}>
        <OnlineModeTabs mode="friendly" isArenaUnlocked={true} onChange={onChange} />
      </ThemeProvider>,
    );

    const friendly = screen.getByTestId('online-tab-friendly');
    const arena = screen.getByTestId('online-tab-arena');
    expect(friendly.getAttribute('aria-selected')).toBe('true');
    expect(arena.getAttribute('aria-selected')).toBe('false');
    expect(friendly.className).toContain('modePillFriendlyActive');
    expect(arena.className).not.toContain('modePillArenaActive');

    fireEvent.click(arena);
    expect(onChange).toHaveBeenCalledWith('arena');

    rerender(
      <ThemeProvider theme={theme}>
        <OnlineModeTabs mode="arena" isArenaUnlocked={true} onChange={onChange} />
      </ThemeProvider>,
    );
    expect(screen.getByTestId('online-tab-arena').getAttribute('aria-selected')).toBe('true');
    expect(screen.getByTestId('online-tab-arena').className).toContain('modePillArenaActive');
    expect(screen.getByTestId('online-tab-friendly').className).not.toContain(
      'modePillFriendlyActive',
    );
  });
});
