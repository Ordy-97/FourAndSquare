import { describe, expect, it } from 'vitest';

interface StoredSubscription {
  endpoint: string;
  kind: 'webpush' | 'fcm';
  fcm_token: string | null;
  p256dh: string | null;
  auth: string | null;
  device_id: string;
  locale: 'fr' | 'en';
  preferred_hour: number;
}

interface LogicModule {
  routePushSubscribeAction(
    repo: unknown,
    body: Record<string, unknown>,
    nowIso?: string,
  ): Promise<unknown>;
}

async function loadPushSubscribeLogic(): Promise<LogicModule> {
  const mods = import.meta.glob('../../../../../../supabase/functions/push-subscribe/logic.ts');
  const loader = Object.values(mods)[0];
  if (!loader) throw new Error('push-subscribe logic.ts not found');
  return (await loader()) as LogicModule;
}

function createFakeRepo() {
  const byEndpoint = new Map<string, StoredSubscription>();
  return {
    byEndpoint,
    async deleteOtherEndpointsForDevice(
      deviceId: string,
      keepEndpoint: string,
      fcmToken: string | null,
    ) {
      for (const [ep, row] of byEndpoint.entries()) {
        if (ep === keepEndpoint) continue;
        if (row.device_id === deviceId || (fcmToken && row.fcm_token === fcmToken)) {
          byEndpoint.delete(ep);
        }
      }
    },
    async upsertSubscription(record: StoredSubscription) {
      byEndpoint.set(record.endpoint, record);
    },
    async deleteSubscription(endpoint: string, deviceId: string) {
      const existing = byEndpoint.get(endpoint);
      if (!existing || existing.device_id !== deviceId) return 0;
      byEndpoint.delete(endpoint);
      return 1;
    },
  };
}

describe('push-subscribe Edge Function logic', () => {
  it('upserts webpush & fcm subscriptions, rotates endpoint per device, and restricts delete by deviceId', async () => {
    const logic = await loadPushSubscribeLogic();
    const repo = createFakeRepo();

    await logic.routePushSubscribeAction(repo, {
      action: 'upsert',
      subscription: {
        endpoint: 'https://push.example.com/1',
        kind: 'webpush',
        p256dh: 'key-1',
        auth: 'auth-1',
        device_id: 'dev-1',
        locale: 'fr',
        preferred_hour: 18,
      },
    });
    expect(repo.byEndpoint.size).toBe(1);

    await logic.routePushSubscribeAction(repo, {
      action: 'upsert',
      subscription: {
        endpoint: 'https://push.example.com/2',
        kind: 'webpush',
        p256dh: 'key-2',
        auth: 'auth-2',
        device_id: 'dev-1',
        locale: 'en',
        preferred_hour: 20,
      },
    });
    expect(repo.byEndpoint.size).toBe(1);
    expect(repo.byEndpoint.has('https://push.example.com/2')).toBe(true);

    // Wrong device_id cannot delete another user's subscription
    const wrongDelete = (await logic.routePushSubscribeAction(repo, {
      action: 'delete',
      endpoint: 'https://push.example.com/2',
      deviceId: 'attacker-dev',
    })) as { deleted: number };
    expect(wrongDelete.deleted).toBe(0);
    expect(repo.byEndpoint.size).toBe(1);

    // Matching device_id deletes cleanly
    const ownDelete = (await logic.routePushSubscribeAction(repo, {
      action: 'delete',
      endpoint: 'https://push.example.com/2',
      deviceId: 'dev-1',
    })) as { deleted: number };
    expect(ownDelete.deleted).toBe(1);
    expect(repo.byEndpoint.size).toBe(0);
  });

  it('validates fcm endpoint coherence and rejects invalid payloads', async () => {
    const logic = await loadPushSubscribeLogic();
    const repo = createFakeRepo();

    await logic.routePushSubscribeAction(repo, {
      action: 'upsert',
      subscription: {
        endpoint: 'fcm://tok-abc',
        kind: 'fcm',
        fcm_token: 'tok-abc',
        device_id: 'dev-android',
      },
    });
    expect(repo.byEndpoint.get('fcm://tok-abc')?.kind).toBe('fcm');

    await expect(
      logic.routePushSubscribeAction(repo, {
        action: 'upsert',
        subscription: {
          endpoint: 'fcm://mismatch',
          kind: 'fcm',
          fcm_token: 'tok-abc',
          device_id: 'dev-android',
        },
      }),
    ).rejects.toMatchObject({ code: 'INVALID_FCM_ENDPOINT', status: 400 });

    await expect(logic.routePushSubscribeAction(repo, { action: 'unknown' })).rejects.toMatchObject(
      { code: 'UNKNOWN_ACTION', status: 400 },
    );
  });
});
