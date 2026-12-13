import { describe, expect, it } from 'vitest';
import i18n from 'i18next';
import {
  applyMove,
  createGame,
  createPoint,
  executeBonus,
  initBonusSession,
  type LevelConfig,
} from '@fourandsquare/game-core';
import { useEconomyStore } from '../economy/index.js';
import { adventureLevelSchema } from './model/schema.js';
import chapter4Data from './data/chapter-4.json';
import chapter5Data from './data/chapter-5.json';
import chapter6Data from './data/chapter-6.json';
import chapter7Data from './data/chapter-7.json';
import chapter8Data from './data/chapter-8.json';
import { useBonusEquipmentStore } from './services/bonusEquipmentStore.js';
import { describeObjective } from './services/objective.js';
import { describeObjectiveShort } from './services/objectiveShort.js';
import { setPityStoragePort } from './storage/pityStorage.js';
import '../../shared/i18n/index.js';

function findRawLevel(
  data: { readonly levels: readonly { readonly number: number; readonly config: unknown }[] },
  num: number,
): LevelConfig {
  const lvl = data.levels.find((l) => l.number === num);
  if (!lvl) throw new Error(`Missing level ${num}`);
  return lvl.config as LevelConfig;
}

describe('Adventure Levels 35-72 Logic & Display Coherence', () => {
  it('wins Level 35 with Lock + 1 blocking move and loses if second threat remains open', () => {
    const cfg = findRawLevel(chapter5Data, 35);
    const game = createGame(cfg);
    const bonus = initBonusSession(cfg, ['lock', null]);
    const locked = executeBonus(game, bonus, 'lock', { targetPoint: createPoint(2, 2) });
    expect(locked.success).toBe(true);

    const win = applyMove(locked.gameState, createPoint(3, 3));
    expect(win.state.endResult.isGameOver).toBe(true);
    expect(win.state.endResult.isVictory).toBe(true);
    expect(win.state.endResult.winner).toBe('player1');

    const loss = applyMove(locked.gameState, createPoint(4, 4));
    expect(loss.state.endResult.isGameOver).toBe(true);
    expect(loss.state.endResult.isVictory).toBe(false);
    expect(loss.state.endResult.winner).toBe('player2');
  });

  it('activates mode chronoTurn cleanly on Levels 47, 57, and 71', () => {
    for (const [data, num, secs] of [
      [chapter6Data, 47, 8],
      [chapter7Data, 57, 8],
      [chapter8Data, 71, 6],
    ] as const) {
      const cfg = findRawLevel(data, num);
      expect(cfg.mode).toBe('chronoTurn');
      expect(cfg.turnTimer).toBe(secs);
    }
  });

  it('starts Level 68 with 0 initial squares', () => {
    const cfg = findRawLevel(chapter8Data, 68);
    const game = createGame(cfg);
    expect(game.scores.player1).toBe(0);
    expect(game.completedSquares).toHaveLength(0);
  });

  it('enforces real targets on Levels 29, 31, 55, 60 and shows combined score/shape text on L54 & L70', async () => {
    await i18n.changeLanguage('fr');
    const l29 = findRawLevel(chapter4Data, 29);
    const l31 = findRawLevel(chapter4Data, 31);
    const l54 = findRawLevel(chapter7Data, 54);
    const l55 = findRawLevel(chapter7Data, 55);
    const l60 = findRawLevel(chapter7Data, 60);
    const l70 = findRawLevel(chapter8Data, 70);

    expect(l31.totalPoint).toBe(4);
    expect(createGame(l29).config.capture?.goldCount).toBe(2);
    expect(createGame(l55).config.shape?.shape).toBe('size3');
    expect(createGame(l60).config.doubleSquare?.count).toBe(1);

    const desc54 = describeObjective(l54);
    const desc70 = describeObjective(l70);
    expect(i18n.t(desc54.translationKey, desc54.params)).toContain('2 carrés dont 1 incliné');
    expect(i18n.t(desc70.translationKey, desc70.params)).toContain('4 carrés dont 1 incliné');
    expect(describeObjectiveShort(l70).text).toContain('4 carrés');
  });

  it('guarantees at least 1 lock equipped on Level 35 retry even when inventory hits 0', async () => {
    useBonusEquipmentStore.getState().clear();
    await useEconomyStore.getState().reset();
    setPityStoragePort({
      getItem: async () => null,
      setItem: async () => {},
      removeItem: async () => {},
      clear: async () => {},
    });
    const raw = chapter5Data.levels.find((l) => l.number === 35);
    const lvl35 = adventureLevelSchema.parse(raw);
    await useEconomyStore.getState().creditGifted('level-35', {});
    await useBonusEquipmentStore.getState().initForLevel(lvl35);
    expect(useEconomyStore.getState().bonusInventory.lock).toBeGreaterThanOrEqual(1);
    expect(useBonusEquipmentStore.getState().equippedSlots).toContain('lock');
  });

  it('requires 2 squares on Level 30 (3 pts) instead of ending on 1 gold square', () => {
    const l30 = findRawLevel(chapter4Data, 30);
    expect(l30.totalPoint).toBe(3);

    let state = createGame(l30);
    state = applyMove(state, createPoint(2, 2)).state;
    state = applyMove(state, createPoint(2, 3)).state;
    expect(state.completedSquares).toHaveLength(1);
    expect(state.scores.player1).toBe(2);
    expect(state.endResult.isGameOver).toBe(false);

    state = applyMove(state, createPoint(0, 5)).state;
    expect(state.completedSquares.length).toBeGreaterThanOrEqual(2);
    expect(state.scores.player1).toBeGreaterThanOrEqual(3);
    expect(state.endResult.isVictory).toBe(true);
  });

  it('describes Level 35 explicitly with Lock + block puzzle objective', async () => {
    await i18n.changeLanguage('fr');
    const l35 = findRawLevel(chapter5Data, 35);
    expect(l35.bonusPolicy?.gifted?.lock).toBeGreaterThanOrEqual(1);
    expect(describeObjective(l35).translationKey).toBe('adventure.objectives.puzzleBlockLock');
    expect(describeObjectiveShort(l35).translationKey).toBe(
      'adventure.objectivesShort.puzzleBlockLock',
    );
  });
});
