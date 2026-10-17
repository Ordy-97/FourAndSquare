import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { createMemoryStorage } from './adapters/memoryStorage.js';
import { createVersionedStorage } from './versionedStorage.js';

describe('Shared Storage and Migrations', () => {
  it('performs CRUD operations with memory adapter', async () => {
    const memory = createMemoryStorage({ initial: 'value' });
    expect(await memory.getItem('initial')).toBe('value');

    await memory.setItem('key1', 'abc');
    expect(await memory.getItem('key1')).toBe('abc');

    await memory.removeItem('key1');
    expect(await memory.getItem('key1')).toBeNull();

    await memory.clear();
    expect(await memory.getItem('initial')).toBeNull();
  });

  it('migrates from schema v1 to a mock schema v2', async () => {
    const v2Schema = z.object({
      username: z.string(),
      coins: z.number(),
    });
    type MockV2 = z.infer<typeof v2Schema>;

    const memory = createMemoryStorage({
      mock_key: JSON.stringify({
        version: 1,
        data: { username: 'Alice' },
      }),
    });

    const storage = createVersionedStorage<MockV2>({
      key: 'mock_key',
      storage: memory,
      currentVersion: 2,
      schema: v2Schema,
      defaultData: { username: 'Default', coins: 0 },
      migrations: [
        {
          toVersion: 2,
          migrate: (raw) => {
            const prev = raw as { username: string };
            return { username: prev.username, coins: 50 };
          },
        },
      ],
    });

    const loaded = await storage.load();
    expect(loaded).toEqual({ username: 'Alice', coins: 50 });
  });

  it('safely recovers to default state on corrupted storage', async () => {
    const schema = z.object({ score: z.number() });
    const memory = createMemoryStorage({
      corrupted_json: '{ invalid json syntax',
      corrupted_envelope: JSON.stringify({ wrong: 'envelope' }),
      invalid_types: JSON.stringify({ version: 1, data: { score: 'not-a-number' } }),
    });

    const defaultData = { score: 100 };

    for (const key of ['corrupted_json', 'corrupted_envelope', 'invalid_types']) {
      const storage = createVersionedStorage({
        key,
        storage: memory,
        currentVersion: 1,
        schema,
        defaultData,
      });

      const loaded = await storage.load();
      expect(loaded).toEqual(defaultData);
    }
  });
});
