import { beforeEach, describe, expect, it } from 'vitest';
import { createMemoryStorage } from '../../shared/storage/index.js';
import { setEconomyClock, setEconomyStoragePort, useEconomyStore } from './index.js';

describe('Economy Store and Persistence', () => {
  let memory: ReturnType<typeof createMemoryStorage>;
  let simulatedTime = 1000000;

  beforeEach(() => {
    simulatedTime = 1000000;
    memory = createMemoryStorage();
    setEconomyStoragePort(memory);
    setEconomyClock({
      now(): number {
        return simulatedTime;
      },
    });
  });

  it('persists victory data and survives page reload', async () => {
    const store = useEconomyStore.getState();
    await store.reset();

    await store.recordVictory(1, 3);
    expect(useEconomyStore.getState().xp).toBe(10);
    expect(useEconomyStore.getState().coins).toBe(100);
    expect(useEconomyStore.getState().totalStars).toBe(3);

    // Simulate page reload
    useEconomyStore.setState({ isLoaded: false, xp: 0, coins: 0, totalStars: 0 });
    await useEconomyStore.getState().load();

    expect(useEconomyStore.getState().xp).toBe(10);
    expect(useEconomyStore.getState().coins).toBe(100);
    expect(useEconomyStore.getState().totalStars).toBe(3);
  });

  it('rewards XP and coins on first win only, preserves best stars', async () => {
    const store = useEconomyStore.getState();
    await store.reset();

    await store.recordVictory(2, 2);
    expect(useEconomyStore.getState().xp).toBe(20);
    expect(useEconomyStore.getState().coins).toBe(100);
    expect(useEconomyStore.getState().totalStars).toBe(2);

    // Replay with lower score
    await store.recordVictory(2, 1);
    expect(useEconomyStore.getState().xp).toBe(20);
    expect(useEconomyStore.getState().coins).toBe(100);
    expect(useEconomyStore.getState().totalStars).toBe(2);

    // Replay with higher score
    await store.recordVictory(2, 3);
    expect(useEconomyStore.getState().xp).toBe(20);
    expect(useEconomyStore.getState().coins).toBe(100);
    expect(useEconomyStore.getState().totalStars).toBe(3);
  });

  it('loses life on adventure defeat and regenerates after elapsed interval', async () => {
    const store = useEconomyStore.getState();
    await store.reset();
    expect(store.lives).toBe(5);

    await store.recordDefeat('adventure');
    expect(useEconomyStore.getState().lives).toBe(4);

    // 2.5 minutes later -> still 4
    simulatedTime += 2.5 * 60 * 1000;
    store.syncLives();
    expect(useEconomyStore.getState().lives).toBe(4);

    // Another 2.5 minutes later (total 5 min) -> regenerated to 5
    simulatedTime += 2.5 * 60 * 1000;
    store.syncLives();
    expect(useEconomyStore.getState().lives).toBe(5);
  });

  it('tracks win streak (+1 on victory, 0 on defeat) and arenaUnlockSeen marker', async () => {
    const store = useEconomyStore.getState();
    await store.reset();
    expect(useEconomyStore.getState().winStreak).toBe(0);
    expect(useEconomyStore.getState().arenaUnlockSeen).toBe(false);

    await store.recordVictory(1, 3);
    expect(useEconomyStore.getState().winStreak).toBe(1);

    await store.recordVictory(2, 2);
    expect(useEconomyStore.getState().winStreak).toBe(2);

    await store.recordDefeat('adventure');
    expect(useEconomyStore.getState().winStreak).toBe(0);

    await store.markArenaUnlockSeen();
    expect(useEconomyStore.getState().arenaUnlockSeen).toBe(true);

    // Reload persists winStreak and arenaUnlockSeen
    useEconomyStore.setState({ isLoaded: false, winStreak: 0, arenaUnlockSeen: false });
    await useEconomyStore.getState().load();
    expect(useEconomyStore.getState().arenaUnlockSeen).toBe(true);
  });
});
