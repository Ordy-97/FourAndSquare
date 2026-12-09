import { PushSubscribeApiError } from './http.ts';
import { requireString, validateUpsertPayload, type PushSubscriptionRecord } from './validation.ts';

export interface PushSubscribeRepo {
  deleteOtherEndpointsForDevice(
    deviceId: string,
    keepEndpoint: string,
    fcmToken: string | null,
  ): Promise<void>;
  upsertSubscription(record: PushSubscriptionRecord): Promise<void>;
  deleteSubscription(endpoint: string, deviceId: string): Promise<number>;
}

export async function handleUpsertSubscription(
  repo: PushSubscribeRepo,
  body: Record<string, unknown>,
  nowIso = new Date().toISOString(),
): Promise<{ readonly ok: true }> {
  const record = validateUpsertPayload(body.subscription, nowIso);
  await repo.deleteOtherEndpointsForDevice(record.device_id, record.endpoint, record.fcm_token);
  await repo.upsertSubscription(record);
  return { ok: true };
}

export async function handleDeleteSubscription(
  repo: PushSubscribeRepo,
  body: Record<string, unknown>,
): Promise<{ readonly ok: true; readonly deleted: number }> {
  const endpoint = requireString(body.endpoint, 'endpoint', 2048);
  const deviceId = requireString(body.deviceId, 'device_id', 128);
  const deleted = await repo.deleteSubscription(endpoint, deviceId);
  return { ok: true, deleted };
}

export async function routePushSubscribeAction(
  repo: PushSubscribeRepo,
  body: Record<string, unknown>,
  nowIso = new Date().toISOString(),
): Promise<unknown> {
  if (body.action === 'upsert') {
    return await handleUpsertSubscription(repo, body, nowIso);
  }
  if (body.action === 'delete') {
    return await handleDeleteSubscription(repo, body);
  }
  throw new PushSubscribeApiError('UNKNOWN_ACTION', 400);
}
