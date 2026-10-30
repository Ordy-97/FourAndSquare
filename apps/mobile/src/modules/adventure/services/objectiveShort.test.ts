import { describe, expect, it } from 'vitest';
import { parseLevelConfig } from '@fourandsquare/game-core';
import { LocalLevelRepository } from './levelRepository.js';
import { describeObjectiveShort } from './objectiveShort.js';

describe('describeObjectiveShort - Archetypes and Compact Text', () => {
  it('classifies every adventure archetype correctly', async () => {
    const repo = new LocalLevelRepository();
    const lvl1 = await repo.getLevel('level-1');
    const lvl2 = await repo.getLevel('level-2');
    const lvl4 = await repo.getLevel('level-4');
    const lvl6 = await repo.getLevel('level-6');
    const lvl9 = await repo.getLevel('level-9');
    const lvl11 = await repo.getLevel('level-11');

    if (!lvl1 || !lvl2 || !lvl4 || !lvl6 || !lvl9 || !lvl11) {
      throw new Error('Levels not found');
    }

    expect(describeObjectiveShort(lvl1.config).archetype).toBe('solo');
    expect(describeObjectiveShort(lvl2.config).archetype).toBe('duel');
    expect(describeObjectiveShort(lvl4.config).archetype).toBe('puzzle');
    expect(describeObjectiveShort(lvl6.config).archetype).toBe('constraints');
    expect(describeObjectiveShort(lvl9.config).archetype).toBe('sprint');
    expect(describeObjectiveShort(lvl11.config).archetype).toBe('precision');
  });

  it('generates expected short text for sprint archetype: "3 carrés · 60 s"', () => {
    const config = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      totalPoint: 3,
      totalTime: 60,
    });
    const desc = describeObjectiveShort(config);
    expect(desc.archetype).toBe('sprint');
    expect(desc.text).toBe('3 carrés · 60 s');
  });

  it('generates expected short text for maxSquares archetype: "Plus de carrés que l\'IA"', () => {
    const config = parseLevelConfig({
      nbRow: 7,
      nbCol: 7,
      totalPoint: 1,
      victoryCondition: 'maxSquares',
      coups: 20,
    });
    const desc = describeObjectiveShort(config);
    expect(desc.archetype).toBe('constraints');
    expect(desc.text).toBe("Plus de carrés que l'IA");
  });

  it('generates expected short text for noConcede archetype: "Sans concéder de point"', () => {
    const config = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      totalPoint: 2,
      victoryCondition: 'noConcede',
    });
    const desc = describeObjectiveShort(config);
    expect(desc.archetype).toBe('constraints');
    expect(desc.text).toBe('Sans concéder de point');
  });

  it('generates expected short text for puzzle block archetype: "Sans concéder de point"', () => {
    const config = parseLevelConfig({
      nbRow: 4,
      nbCol: 4,
      totalPoint: 1,
      victoryCondition: 'noConcede',
      preList: [
        { point: { row: 0, col: 0 }, player: 'player2' },
        { point: { row: 0, col: 1 }, player: 'player2' },
        { point: { row: 1, col: 0 }, player: 'player2' },
      ],
      pointToHit: { row: 1, col: 1 },
      coups: 1,
    });
    const desc = describeObjectiveShort(config);
    expect(desc.archetype).toBe('puzzle');
    expect(desc.text).toBe('Sans concéder de point');
  });

  it('generates expected short text for precision archetype: "X carrés · 10 s/tour"', () => {
    const config = parseLevelConfig({
      nbRow: 6,
      nbCol: 6,
      totalPoint: 4,
      totalTime: 0,
      mode: 'chronoTurn',
    });
    const desc = describeObjectiveShort(config);
    expect(desc.archetype).toBe('precision');
    expect(desc.text).toBe('4 carrés · 10 s/tour');
  });

  it('generates expected short text for precision archetype with maxSquares: "Plus de carrés · 10 s/tour"', () => {
    const config = parseLevelConfig({
      nbRow: 6,
      nbCol: 6,
      victoryCondition: 'maxSquares',
      mode: 'chronoTurn',
      turnTimer: 10,
    });
    const desc = describeObjectiveShort(config);
    expect(desc.archetype).toBe('precision');
    expect(desc.text).toBe('Plus de carrés · 10 s/tour');
  });

  it('generates expected short text for solo archetype', () => {
    const config = parseLevelConfig({
      nbRow: 4,
      nbCol: 4,
      totalPoint: 1,
      only: true,
      coups: 8,
    });
    const desc = describeObjectiveShort(config);
    expect(desc.archetype).toBe('solo');
    expect(desc.text).toBe('1 carrés · 8 coups');
  });

  it('generates expected short text for duel archetype: "Premier à X carrés"', () => {
    const config = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      totalPoint: 3,
      victoryCondition: 'targetScore',
    });
    const desc = describeObjectiveShort(config);
    expect(desc.archetype).toBe('duel');
    expect(desc.text).toBe('Premier à 3 carrés');
  });
});
