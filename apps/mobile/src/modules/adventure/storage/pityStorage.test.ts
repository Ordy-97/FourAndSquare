import { beforeEach, describe, expect, it } from 'vitest';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import {
  getConsecutiveFailures,
  getPityDefenseMalus,
  loadPityData,
  recordLevelFailure,
  recordLevelVictory,
  setPityStoragePort,
  shouldApplyDefenseMalus,
} from './pityStorage.js';

describe('Pity timer storage and defense malus', () => {
  let memory: ReturnType<typeof createMemoryStorage>;

  beforeEach(async () => {
    memory = createMemoryStorage();
    setPityStoragePort(memory);
    await loadPityData();
  });

  it('starts at 0 failures with no defense malus', () => {
    expect(getConsecutiveFailures('level-6')).toBe(0);
    expect(shouldApplyDefenseMalus('level-6')).toBe(false);
    expect(getPityDefenseMalus('level-6', true)).toBe(0);
  });

  it('triggers defenseMalus 0.15 only at 4th attempt after 3 consecutive failures', async () => {
    // 1st failure
    const count1 = await recordLevelFailure('level-6');
    expect(count1).toBe(1);
    expect(shouldApplyDefenseMalus('level-6')).toBe(false);
    expect(getPityDefenseMalus('level-6', true)).toBe(0);

    // 2nd failure
    const count2 = await recordLevelFailure('level-6');
    expect(count2).toBe(2);
    expect(shouldApplyDefenseMalus('level-6')).toBe(false);
    expect(getPityDefenseMalus('level-6', true)).toBe(0);

    // 3rd failure
    const count3 = await recordLevelFailure('level-6');
    expect(count3).toBe(3);
    // 4th attempt now has 3 consecutive failures!
    expect(shouldApplyDefenseMalus('level-6')).toBe(true);
    expect(getPityDefenseMalus('level-6', true)).toBe(0.15);
  });

  it('has zero defense malus for puzzles without AI even after 3 failures', async () => {
    await recordLevelFailure('level-4');
    await recordLevelFailure('level-4');
    await recordLevelFailure('level-4');

    expect(shouldApplyDefenseMalus('level-4')).toBe(true);
    expect(getPityDefenseMalus('level-4', false)).toBe(0);
  });

  it('resets consecutive failures counter to 0 upon victory', async () => {
    await recordLevelFailure('level-6');
    await recordLevelFailure('level-6');
    await recordLevelFailure('level-6');
    expect(shouldApplyDefenseMalus('level-6')).toBe(true);

    await recordLevelVictory('level-6');
    expect(getConsecutiveFailures('level-6')).toBe(0);
    expect(shouldApplyDefenseMalus('level-6')).toBe(false);
    expect(getPityDefenseMalus('level-6', true)).toBe(0);
  });
});
