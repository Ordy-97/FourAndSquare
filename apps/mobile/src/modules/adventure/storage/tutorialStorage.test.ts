import { beforeEach, describe, expect, it } from 'vitest';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import {
  isFirstLaunchDone,
  isIntroSeen,
  isStepCompleted,
  loadTutorialData,
  markFirstLaunchDone,
  markIntroSeen,
  markStepCompleted,
  setTutorialStoragePort,
} from './tutorialStorage.js';

describe('tutorialStorage', () => {
  beforeEach(() => {
    setTutorialStoragePort(createMemoryStorage());
  });

  it('marks steps as completed and checks status', async () => {
    await loadTutorialData();
    expect(isStepCompleted('step-1')).toBe(false);

    await markStepCompleted('step-1');
    expect(isStepCompleted('step-1')).toBe(true);

    // Idempotent
    await markStepCompleted('step-1');
    expect(isStepCompleted('step-1')).toBe(true);
  });

  it('records seen intro keys', async () => {
    await loadTutorialData();
    expect(isIntroSeen('intro-1')).toBe(false);

    await markIntroSeen('intro-1');
    expect(isIntroSeen('intro-1')).toBe(true);
  });

  it('manages firstLaunchDone flag', async () => {
    await loadTutorialData();
    expect(isFirstLaunchDone()).toBe(false);

    await markFirstLaunchDone();
    expect(isFirstLaunchDone()).toBe(true);
  });
});
