import { beforeEach, describe, expect, it } from 'vitest';
import { createMemoryStorage } from '../../storage/index.js';
import {
  isStepDone,
  isTourDone,
  loadTourData,
  markStepCompleted,
  markTourCompleted,
  markTourSkipped,
  resetTourStorage,
  setTourStoragePort,
} from './tourStorage.js';

describe('tourStorage', () => {
  beforeEach(() => {
    setTourStoragePort(createMemoryStorage());
  });

  it('loads default empty tour data initially', async () => {
    const data = await loadTourData();
    expect(data.completedTourIds).toEqual([]);
    expect(data.skippedTourIds).toEqual([]);
    expect(data.completedStepIds).toEqual([]);
    expect(isTourDone('any-tour')).toBe(false);
  });

  it('marks a tour as completed', async () => {
    await markTourCompleted('test-tour');
    expect(isTourDone('test-tour')).toBe(true);

    const reloaded = await loadTourData();
    expect(reloaded.completedTourIds).toContain('test-tour');
  });

  it('marks a tour as skipped', async () => {
    await markTourSkipped('skip-tour');
    expect(isTourDone('skip-tour')).toBe(true);

    const reloaded = await loadTourData();
    expect(reloaded.skippedTourIds).toContain('skip-tour');
  });

  it('marks individual steps as completed', async () => {
    expect(isStepDone('tour-1', 'step-1')).toBe(false);
    await markStepCompleted('tour-1', 'step-1');
    expect(isStepDone('tour-1', 'step-1')).toBe(true);
    expect(isStepDone('tour-1', 'step-2')).toBe(false);
  });

  it('considers steps done when whole tour is done', async () => {
    await markTourCompleted('tour-all');
    expect(isStepDone('tour-all', 'any-step')).toBe(true);
  });

  it('resets tour storage to defaults', async () => {
    await markTourCompleted('tour-to-reset');
    await markStepCompleted('tour-to-reset', 'step-1');
    expect(isTourDone('tour-to-reset')).toBe(true);

    await resetTourStorage();
    expect(isTourDone('tour-to-reset')).toBe(false);
    expect(isStepDone('tour-to-reset', 'step-1')).toBe(false);
  });
});
