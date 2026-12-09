import { fetchAccessToken, loadServiceAccount } from './fcmAuth.ts';
import type { PushPayload } from './types.ts';

export interface FcmSendResult {
  readonly ok: boolean;
  readonly pruned: boolean;
  readonly statusCode?: number;
  readonly detail?: string;
}

function isUnregisteredResponse(status: number, bodyText: string): boolean {
  return status === 404 || bodyText.includes('UNREGISTERED');
}

function buildFcmRequestBody(fcmToken: string, payload: PushPayload): string {
  return JSON.stringify({
    message: {
      token: fcmToken,
      notification: { title: payload.title, body: payload.body },
      data: {
        url: payload.url,
        tag: payload.tag,
        messageKey: payload.messageKey,
        scenario: payload.scenario,
      },
      android: {
        notification: { tag: payload.tag, channel_id: 'default' },
      },
    },
  });
}

export async function sendFcmNotification(
  fcmToken: string,
  payload: PushPayload,
): Promise<FcmSendResult> {
  const sa = loadServiceAccount();
  if (!sa) {
    return { ok: false, pruned: false, detail: 'MISSING_FIREBASE_SERVICE_ACCOUNT_JSON' };
  }
  try {
    const accessToken = await fetchAccessToken(sa);
    const endpoint = `https://fcm.googleapis.com/v1/projects/${sa.project_id}/messages:send`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: buildFcmRequestBody(fcmToken, payload),
    });
    if (res.ok) return { ok: true, pruned: false, statusCode: res.status };
    const detail = await res.text();
    return {
      ok: false,
      pruned: isUnregisteredResponse(res.status, detail),
      statusCode: res.status,
      detail,
    };
  } catch (err: unknown) {
    return { ok: false, pruned: false, detail: err instanceof Error ? err.message : String(err) };
  }
}
