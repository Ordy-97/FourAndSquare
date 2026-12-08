import type { PushPayload } from './types.ts';

interface ServiceAccountConfig {
  readonly project_id: string;
  readonly client_email: string;
  readonly private_key: string;
}

export interface FcmSendResult {
  readonly ok: boolean;
  readonly pruned: boolean;
  readonly statusCode?: number;
  readonly detail?: string;
}

let cachedToken: { readonly value: string; readonly expiresAtMs: number } | null = null;

function toBase64Url(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) {
    bin += String.fromCharCode(bytes[i] ?? 0);
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function encodeJsonPart(value: unknown): string {
  return toBase64Url(new TextEncoder().encode(JSON.stringify(value)));
}

function pemToArrayBuffer(pem: string): ArrayBuffer {
  const cleaned = pem
    .replace(/-----BEGIN PRIVATE KEY-----/g, '')
    .replace(/-----END PRIVATE KEY-----/g, '')
    .replace(/\s+/g, '');
  const binary = atob(cleaned);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

function loadServiceAccount(): ServiceAccountConfig | null {
  const raw = Deno.env.get('FIREBASE_SERVICE_ACCOUNT_JSON');
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<ServiceAccountConfig>;
    if (!parsed.project_id || !parsed.client_email || !parsed.private_key) return null;
    return {
      project_id: parsed.project_id,
      client_email: parsed.client_email,
      private_key: parsed.private_key,
    };
  } catch {
    return null;
  }
}

async function signJwtAssertion(sa: ServiceAccountConfig): Promise<string> {
  const nowSec = Math.floor(Date.now() / 1000);
  const header = encodeJsonPart({ alg: 'RS256', typ: 'JWT' });
  const claim = encodeJsonPart({
    iss: sa.client_email,
    scope: 'https://www.googleapis.com/auth/firebase.messaging',
    aud: 'https://oauth2.googleapis.com/token',
    iat: nowSec,
    exp: nowSec + 3600,
  });
  const signingInput = `${header}.${claim}`;
  const key = await crypto.subtle.importKey(
    'pkcs8',
    pemToArrayBuffer(sa.private_key),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    key,
    new TextEncoder().encode(signingInput),
  );
  return `${signingInput}.${toBase64Url(new Uint8Array(sig))}`;
}

async function fetchAccessToken(sa: ServiceAccountConfig): Promise<string> {
  const nowMs = Date.now();
  if (cachedToken && cachedToken.expiresAtMs > nowMs + 60_000) {
    return cachedToken.value;
  }
  const assertion = await signJwtAssertion(sa);
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
  });
  if (!res.ok) {
    throw new Error(`FCM OAuth error ${res.status}: ${await res.text()}`);
  }
  const data = (await res.json()) as {
    readonly access_token: string;
    readonly expires_in?: number;
  };
  cachedToken = {
    value: data.access_token,
    expiresAtMs: nowMs + (data.expires_in ?? 3600) * 1000,
  };
  return cachedToken.value;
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
