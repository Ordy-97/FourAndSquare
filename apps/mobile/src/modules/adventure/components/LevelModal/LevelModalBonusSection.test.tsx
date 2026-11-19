import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import '../../../../shared/i18n/index.js';
import { parseLevelConfig } from '@fourandsquare/game-core';
import type { AdventureLevel } from '../../model/types.js';
import { useEconomyStore } from '../../../economy/index.js';
import { useBonusEquipmentStore } from '../../services/bonusEquipmentStore.js';
import { LevelModalBonusSection } from './LevelModalBonusSection.js';

function createMockLevel(overrides?: Partial<AdventureLevel>): AdventureLevel {
  return {
    id: 'level-1',
    number: 1,
    chapterId: 'ch1',
    nameKey: 'adventure.levels.1',
    consumesLife: true,
    showAids: false,
    pacing: 'rise',
    adaptiveStart: 2,
    tutorial: [],
    config: parseLevelConfig({
      nbRow: 4,
      nbCol: 4,
      ...(overrides?.config as object),
    }),
    ...overrides,
  };
}

describe('LevelModalBonusSection', () => {
  beforeEach(async () => {
    useBonusEquipmentStore.getState().clear();
    await useEconomyStore.getState().reset();
  });

  it('renders Pure Trial chip when level is pure', () => {
    const pureLvl = createMockLevel({
      config: parseLevelConfig({
        nbRow: 4,
        nbCol: 4,
        bonusPolicy: { pure: true, allowed: 'none' },
      }),
    });
    render(<LevelModalBonusSection level={pureLvl} />);
    expect(screen.getByTestId('pure-trial-chip')).toBeDefined();
    expect(screen.queryByTestId('level-modal-bonus-slot-0')).toBeNull();
  });

  it('renders two bonus slots and opens picker on click', () => {
    const level = createMockLevel();
    render(<LevelModalBonusSection level={level} />);

    const slot0 = screen.getByTestId('level-modal-bonus-slot-0');
    const slot1 = screen.getByTestId('level-modal-bonus-slot-1');
    expect(slot0).toBeDefined();
    expect(slot1).toBeDefined();

    fireEvent.click(slot0);
    expect(screen.getByTestId('bonus-picker-modal')).toBeDefined();
  });

  it('renders pity bonus chip when offered', () => {
    useBonusEquipmentStore.setState({ pityBonusOffered: 'hint' });
    const level = createMockLevel();
    render(<LevelModalBonusSection level={level} />);

    const pityChip = screen.getByTestId('pity-bonus-chip');
    expect(pityChip).toBeDefined();
    expect(pityChip.textContent).toContain('Loupe');
  });
});
