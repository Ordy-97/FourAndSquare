import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '../../app/theme/index.js';
import '../../shared/i18n/index.js';
import { AbandonDialog } from './components/AbandonDialog.js';
import { ArenaUnlockDialog } from './components/ArenaUnlockDialog.js';
import { PortalImprovableLevels } from './components/PortalImprovableLevels.js';
import { adventureLevelSchema } from './model/schema.js';

const mockLevel1 = adventureLevelSchema.parse({
  id: 'level-1',
  number: 1,
  chapterId: 'chapter-1',
  nameKey: 'adventure.levels.1.name',
  showAids: false,
  config: {
    nbRow: 4,
    nbCol: 4,
    only: true,
    totalPoint: 1,
    coup2: 6,
    coup3: 4,
    victoryCondition: 'targetScore',
    mode: 'normal',
  },
});

const mockLevel2 = adventureLevelSchema.parse({
  id: 'level-2',
  number: 2,
  chapterId: 'chapter-1',
  nameKey: 'adventure.levels.2.name',
  showAids: false,
  config: {
    nbRow: 4,
    nbCol: 4,
    only: true,
    totalPoint: 2,
    coup2: 6,
    coup3: 4,
    victoryCondition: 'targetScore',
    mode: 'normal',
  },
});

describe('Adventure Auxiliary Dialogs', () => {
  it('AbandonDialog: prompts confirmation with life loss warning', () => {
    const onCancel = vi.fn();
    const onConfirm = vi.fn();

    render(
      <ThemeProvider theme={theme}>
        <AbandonDialog open onCancel={onCancel} onConfirm={onConfirm} />
      </ThemeProvider>,
    );

    expect(screen.getByText(/Abandonner \? -1 vie/i)).toBeTruthy();
    fireEvent.click(screen.getByTestId('abandon-cancel-button'));
    expect(onCancel).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByTestId('abandon-confirm-button'));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('ArenaUnlockDialog: renders unlock message and closes on continue', () => {
    const onClose = vi.fn();
    render(
      <ThemeProvider theme={theme}>
        <ArenaUnlockDialog open onClose={onClose} />
      </ThemeProvider>,
    );

    expect(screen.getByText(/Arène débloquée !/i)).toBeTruthy();
    fireEvent.click(screen.getByTestId('arena-unlock-confirm-button'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('ArenaUnlockDialog: calls onDiscover when discover button is clicked', () => {
    const onClose = vi.fn();
    const onDiscover = vi.fn();
    render(
      <ThemeProvider theme={theme}>
        <ArenaUnlockDialog open onClose={onClose} onDiscover={onDiscover} />
      </ThemeProvider>,
    );

    fireEvent.click(screen.getByTestId('arena-unlock-confirm-button'));
    expect(onDiscover).toHaveBeenCalledTimes(1);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('PortalImprovableLevels: lists 1 and 2 star levels and opens objective on click', () => {
    const onSelect = vi.fn();
    const completed = {
      '1': { stars: 1 },
      '2': { stars: 3 },
    };

    render(
      <ThemeProvider theme={theme}>
        <PortalImprovableLevels
          levels={[mockLevel1, mockLevel2]}
          completedLevels={completed}
          onSelectLevel={onSelect}
        />
      </ThemeProvider>,
    );

    expect(screen.getByText(/Améliorez vos étoiles :/i)).toBeTruthy();
    const btn1 = screen.getByTestId('improve-level-button-1');
    expect(btn1).toBeTruthy();
    expect(screen.queryByTestId('improve-level-button-2')).toBeNull();

    fireEvent.click(btn1);
    expect(onSelect).toHaveBeenCalledWith(mockLevel1);
  });
});
