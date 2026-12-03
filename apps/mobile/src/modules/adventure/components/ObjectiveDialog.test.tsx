import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '../../../app/theme/index.js';
import '../../../shared/i18n/index.js';
import { adventureLevelSchema } from '../model/schema.js';
import { ObjectiveDialog } from './ObjectiveDialog.js';

const mockLevel = adventureLevelSchema.parse({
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
    coups: 4,
    coup2: 6,
    coup3: 4,
    victoryCondition: 'targetScore',
    mode: 'normal',
  },
});

function renderDialog(props: Partial<Parameters<typeof ObjectiveDialog>[0]>) {
  return render(
    <ThemeProvider theme={theme}>
      <ObjectiveDialog
        level={props.level ?? mockLevel}
        open={props.open ?? true}
        lives={props.lives}
        countdown={props.countdown}
        onClose={props.onClose ?? vi.fn()}
        onStart={props.onStart ?? vi.fn()}
        onOpenLounge={props.onOpenLounge}
      />
    </ThemeProvider>,
  );
}

describe('ObjectiveDialog component', () => {
  it('renders centered dialog with level name, objective pill, criteria and play button without scrolling', () => {
    renderDialog({ open: true });

    expect(screen.getByText(/Niveau 1/i)).toBeTruthy();
    expect(screen.getByTestId('objective-pill')).toBeTruthy();
    expect(screen.getByTestId('start-level-button')).toBeTruthy();

    // Verify Bonus & Boosters is NOT rendered
    expect(screen.queryByText(/Bonus & Boosters/i)).toBeNull();

    // Verify paper styling enforces no scrollbar and fit content
    const paper = screen.getByTestId('objective-dialog-paper');
    expect(paper.style.overflow).toBe('hidden');
  });

  it('closes when clicking the close button', () => {
    const onClose = vi.fn();
    renderDialog({ onClose });

    const closeBtn = screen.getByTestId('close-dialog-button');
    fireEvent.click(closeBtn);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('closes when pressing the Escape key', () => {
    const onClose = vi.fn();
    renderDialog({ onClose });

    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
  });

  it('triggers onStart when JOUER button is clicked', () => {
    const onStart = vi.fn();
    renderDialog({ onStart });

    const playBtn = screen.getByTestId('start-level-button');
    fireEvent.click(playBtn);
    expect(onStart).toHaveBeenCalledWith(mockLevel);
  });

  it('refuses start and displays cooldown + active Lounge CTA at 0 lives if consumesLife is true', () => {
    const consumesLevel = { ...mockLevel, consumesLife: true };
    const onClose = vi.fn();
    const onOpenLounge = vi.fn();
    renderDialog({ level: consumesLevel, lives: 0, countdown: '14:22', onClose, onOpenLounge });

    expect(screen.queryByTestId('start-level-button')).toBeNull();
    expect(screen.getByTestId('no-lives-container')).toBeTruthy();
    expect(screen.getByText(/14:22/i)).toBeTruthy();

    const loungeBtn = screen.getByTestId('free-lounge-button');
    expect(loungeBtn).toHaveProperty('disabled', false);
    expect(loungeBtn.textContent).toBe('Jouer en Salon libre');
    expect(loungeBtn.textContent).not.toMatch(/Bientôt/i);

    fireEvent.click(loungeBtn);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onOpenLounge).toHaveBeenCalledTimes(1);
  });

  it('allows start at 0 lives if consumesLife is false', () => {
    const freeLevel = { ...mockLevel, consumesLife: false };
    renderDialog({ level: freeLevel, lives: 0 });

    expect(screen.getByTestId('start-level-button')).toBeTruthy();
    expect(screen.queryByTestId('no-lives-container')).toBeNull();
  });
});
