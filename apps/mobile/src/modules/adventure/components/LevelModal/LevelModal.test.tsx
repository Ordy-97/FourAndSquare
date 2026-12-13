import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '../../../../app/theme/index.js';
import '../../../../shared/i18n/index.js';
import { adventureLevelSchema } from '../../model/schema.js';
import { LevelModal, type LevelModalProps } from './LevelModal.js';

const mockLevel = adventureLevelSchema.parse({
  id: 'level-3',
  number: 3,
  chapterId: 'chapter-1',
  nameKey: 'adventure.levels.3.name',
  showAids: false,
  config: {
    nbRow: 4,
    nbCol: 4,
    only: true,
    totalPoint: 2,
    coups: 8,
    coup2: 10,
    coup3: 8,
    victoryCondition: 'targetScore',
    mode: 'normal',
    stars: {
      metric: 'moves',
      two: 10,
      three: 8,
    },
  },
});

function renderLevelModal(props?: Partial<LevelModalProps>) {
  const onClose = vi.fn();
  const onStart = vi.fn();
  const result = render(
    <ThemeProvider theme={theme}>
      <LevelModal level={mockLevel} open={true} onClose={onClose} onStart={onStart} {...props} />
    </ThemeProvider>,
  );
  return { ...result, onClose, onStart };
}

describe('LevelModal Component', () => {
  it('renders correctly matching snapshot and displays gaming elements', () => {
    const { asFragment } = renderLevelModal();
    expect(asFragment()).toMatchSnapshot();

    expect(screen.getByTestId('level-modal-chapter-chip')).toBeTruthy();
    expect(screen.getByTestId('level-modal-title').textContent).toMatch(/Niveau 3/i);
    expect(screen.getByTestId('level-modal-objective')).toBeTruthy();
    expect(screen.getByTestId('level-modal-stars')).toBeTruthy();
    expect(screen.getByTestId('start-level-button').textContent).toMatch(/JOUER/i);
  });

  it('triggers onStart when JOUER is clicked', () => {
    const { onStart } = renderLevelModal();
    const playBtn = screen.getByTestId('start-level-button');
    fireEvent.click(playBtn);
    expect(onStart).toHaveBeenCalledWith(mockLevel);
  });

  it('triggers onClose when close icon is clicked', () => {
    const { onClose } = renderLevelModal();
    const closeBtn = screen.getByTestId('close-dialog-button');
    fireEvent.click(closeBtn);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('renders readOnly mode with Fermer button', () => {
    const { onClose } = renderLevelModal({ readOnly: true });
    expect(screen.queryByTestId('start-level-button')).toBeNull();
    const closeBtn = screen.getByTestId('close-readonly-dialog-button');
    fireEvent.click(closeBtn);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('shows enabled Play Free Lounge button when lives are 0', () => {
    const onOpenLounge = vi.fn();
    const consumesLevel = { ...mockLevel, consumesLife: true };
    const { onClose } = renderLevelModal({
      level: consumesLevel,
      lives: 0,
      countdown: '02:39',
      onOpenLounge,
    });

    const loungeBtn = screen.getByTestId('free-lounge-button');
    expect(loungeBtn).toHaveProperty('disabled', false);
    expect(loungeBtn.textContent).toBe('Jouer en Salon libre');
    fireEvent.click(loungeBtn);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onOpenLounge).toHaveBeenCalledTimes(1);
  });

  it('displays gold x2 note only on levels with gold scoring', () => {
    renderLevelModal();
    expect(screen.queryByTestId('level-modal-gold-note')).toBeNull();

    const goldLevel = adventureLevelSchema.parse({
      ...mockLevel,
      id: 'level-24',
      number: 24,
      config: {
        ...mockLevel.config,
        modifiers: [{ type: 'gold', dots: [{ row: 1, col: 1 }] }],
      },
    });
    renderLevelModal({ level: goldLevel });
    expect(screen.getByTestId('level-modal-gold-note').textContent).toMatch(/2/);
  });
});
